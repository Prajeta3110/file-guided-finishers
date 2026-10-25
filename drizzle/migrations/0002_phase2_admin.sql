ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'ops';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'verification';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'support';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'finance';

CREATE TABLE public.drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid UNIQUE REFERENCES public.driver_applications(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  transmissions text[] NOT NULL DEFAULT '{}',
  active boolean NOT NULL DEFAULT true,
  approved_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.drivers TO service_role;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.bookings
  ADD COLUMN driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  ADD COLUMN customer_user_id uuid,
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX bookings_customer_user_idx ON public.bookings(customer_user_id);

ALTER TABLE public.driver_applications
  ADD COLUMN review_note text,
  ADD COLUMN reviewed_by uuid,
  ADD COLUMN reviewed_at timestamptz;

CREATE TABLE public.booking_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  note text,
  actor uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.booking_events TO service_role;
ALTER TABLE public.booking_events ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tariffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL,
  service_slug text NOT NULL,
  base_amount numeric(10,2) NOT NULL CHECK (base_amount >= 0),
  included_hours integer CHECK (included_hours > 0),
  extra_hour_amount numeric(10,2) CHECK (extra_hour_amount >= 0),
  night_charge numeric(10,2) CHECK (night_charge >= 0),
  notes text,
  active boolean NOT NULL DEFAULT true,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (city, service_slug)
);
GRANT ALL ON public.tariffs TO service_role;
ALTER TABLE public.tariffs ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.user_roles TO service_role;