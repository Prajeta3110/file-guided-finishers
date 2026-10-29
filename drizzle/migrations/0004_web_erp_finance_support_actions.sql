CREATE TABLE public.erp_actions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, evidence text NOT NULL, reporting_from date NOT NULL, reporting_to date NOT NULL, priority text NOT NULL DEFAULT 'Review' CHECK(priority IN ('Urgent','Review')), assignee text NOT NULL DEFAULT '', department text NOT NULL DEFAULT '', deadline date, success_metric text NOT NULL, assumptions text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'PROPOSED' CHECK(status IN ('PROPOSED','APPROVED','REJECTED','IN_PROGRESS','COMPLETED')), outcome text NOT NULL DEFAULT '', created_by uuid NOT NULL, updated_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.erp_actions TO service_role;
ALTER TABLE public.erp_actions ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.business_expenses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), expense_date date NOT NULL, category text NOT NULL, classification text NOT NULL CHECK(classification IN ('fixed','variable','unclassified')), amount_paise bigint NOT NULL CHECK(amount_paise > 0 AND amount_paise <= 10000000000), city text NOT NULL DEFAULT '', service_slug text NOT NULL DEFAULT '', booking_id uuid REFERENCES public.bookings(id), description text NOT NULL, payment_state text NOT NULL DEFAULT 'UNPAID' CHECK(payment_state IN ('UNPAID','PAID')), evidence_reference text NOT NULL, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.business_expenses TO service_role;
ALTER TABLE public.business_expenses ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.booking_bills (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL REFERENCES public.bookings(id), version integer NOT NULL CHECK(version > 0), lines jsonb NOT NULL, total_paise bigint NOT NULL CHECK(total_paise > 0 AND total_paise <= 10000000000), status text NOT NULL DEFAULT 'APPROVED' CHECK(status IN ('APPROVED','SUPERSEDED')), approved_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(booking_id,version)
);
GRANT ALL ON public.booking_bills TO service_role;
ALTER TABLE public.booking_bills ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX one_current_bill ON public.booking_bills(booking_id) WHERE status = 'APPROVED';
CREATE TABLE public.payment_transactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL REFERENCES public.bookings(id), bill_id uuid NOT NULL REFERENCES public.booking_bills(id), provider text NOT NULL, provider_reference text NOT NULL, kind text NOT NULL CHECK(kind IN ('COLLECTION','REFUND')), status text NOT NULL CHECK(status IN ('PENDING','FAILED','VERIFIED')), amount_paise bigint NOT NULL CHECK(amount_paise > 0), currency text NOT NULL DEFAULT 'INR' CHECK(currency='INR'), verified_at timestamptz, settlement_reference text, settled_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(provider,provider_reference,kind), CHECK(status <> 'VERIFIED' OR verified_at IS NOT NULL)
);
GRANT ALL ON public.payment_transactions TO service_role;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.support_cases (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid REFERENCES public.bookings(id), customer_name text NOT NULL, customer_phone text NOT NULL, kind text NOT NULL CHECK(kind IN ('ENQUIRY','COMPLAINT','INCIDENT','CORPORATE')), subject text NOT NULL, details text NOT NULL, status text NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN','IN_PROGRESS','RESOLVED')), assignee text NOT NULL DEFAULT '', resolution text NOT NULL DEFAULT '', created_by uuid NOT NULL, updated_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.support_cases TO service_role;
ALTER TABLE public.support_cases ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.erp_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entity text NOT NULL, entity_id uuid NOT NULL, operation text NOT NULL, snapshot jsonb NOT NULL, actor uuid, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.erp_audit TO service_role;
ALTER TABLE public.erp_audit ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.audit_erp_record() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN INSERT INTO public.erp_audit(entity,entity_id,operation,snapshot,actor) VALUES(TG_TABLE_NAME,NEW.id,TG_OP,to_jsonb(NEW),COALESCE((to_jsonb(NEW)->>'updated_by')::uuid,(to_jsonb(NEW)->>'created_by')::uuid,(to_jsonb(NEW)->>'approved_by')::uuid)); RETURN NEW; END; $$;
CREATE TRIGGER audit_actions AFTER INSERT OR UPDATE ON public.erp_actions FOR EACH ROW EXECUTE FUNCTION public.audit_erp_record();
CREATE TRIGGER audit_expenses AFTER INSERT ON public.business_expenses FOR EACH ROW EXECUTE FUNCTION public.audit_erp_record();
CREATE TRIGGER audit_bills AFTER INSERT OR UPDATE ON public.booking_bills FOR EACH ROW EXECUTE FUNCTION public.audit_erp_record();
CREATE TRIGGER audit_support AFTER INSERT OR UPDATE ON public.support_cases FOR EACH ROW EXECUTE FUNCTION public.audit_erp_record();
ALTER TABLE public.bookings ADD COLUMN advance_required boolean NOT NULL DEFAULT false;
ALTER TABLE public.bookings ALTER COLUMN advance_required SET DEFAULT true;
COMMENT ON COLUMN public.bookings.advance_required IS 'Existing bookings remain exempt; new requests require provider-verified 40 percent advance before assignment or confirmation.';
CREATE FUNCTION public.enforce_booking_advance() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ DECLARE total bigint; received bigint; BEGIN IF NEW.advance_required AND NEW.status IN ('ASSIGNED','ACCEPTED','DRIVER_ARRIVED','IN_PROGRESS','COMPLETED') AND (TG_OP='INSERT' OR NEW.status IS DISTINCT FROM OLD.status OR NEW.driver_id IS DISTINCT FROM OLD.driver_id) THEN SELECT total_paise INTO total FROM public.booking_bills WHERE booking_id=NEW.id AND status='APPROVED'; SELECT COALESCE(sum(CASE WHEN kind='COLLECTION' THEN amount_paise ELSE -amount_paise END),0) INTO received FROM public.payment_transactions WHERE booking_id=NEW.id AND status='VERIFIED' AND currency='INR'; IF total IS NULL OR received < ceil(total::numeric * 0.4) THEN RAISE EXCEPTION 'The mandatory 40%% advance must be verified before assigning or confirming this booking.'; END IF; END IF; RETURN NEW; END; $$;
CREATE TRIGGER require_verified_advance BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.enforce_booking_advance();
CREATE FUNCTION public.approve_booking_bill(p_booking uuid,p_lines jsonb,p_actor uuid) RETURNS uuid LANGUAGE plpgsql SET search_path=public AS $$ DECLARE next_version integer; total bigint; result uuid; BEGIN PERFORM 1 FROM public.bookings WHERE id=p_booking FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Booking not found'; END IF; IF EXISTS(SELECT 1 FROM public.payment_transactions WHERE booking_id=p_booking AND status='VERIFIED') THEN RAISE EXCEPTION 'Paid bills require an adjustment; cannot replace the approved bill'; END IF; IF jsonb_typeof(p_lines)<>'array' OR jsonb_array_length(p_lines)<1 OR jsonb_array_length(p_lines)>30 THEN RAISE EXCEPTION 'Invalid bill lines'; END IF; IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_lines) l WHERE length(trim(l->>'description'))<1 OR (l->>'amount_paise')::numeric<=0 OR (l->>'amount_paise')::numeric<>trunc((l->>'amount_paise')::numeric)) THEN RAISE EXCEPTION 'Invalid bill line'; END IF; SELECT sum((l->>'amount_paise')::bigint) INTO total FROM jsonb_array_elements(p_lines) l; SELECT COALESCE(max(version),0)+1 INTO next_version FROM public.booking_bills WHERE booking_id=p_booking; UPDATE public.booking_bills SET status='SUPERSEDED' WHERE booking_id=p_booking AND status='APPROVED'; INSERT INTO public.booking_bills(booking_id,version,lines,total_paise,approved_by) VALUES(p_booking,next_version,p_lines,total,p_actor) RETURNING id INTO result; RETURN result; END; $$;
REVOKE ALL ON FUNCTION public.approve_booking_bill(uuid,jsonb,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.approve_booking_bill(uuid,jsonb,uuid) TO service_role;