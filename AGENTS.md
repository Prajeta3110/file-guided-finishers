<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Public form writes (bookings, quotes, driver applications, contact) go through server functions in src/lib/forms.functions.ts using the admin client; tables have RLS with no public policies, so the browser never reads or writes them directly.
- Booking tracking requires both reference and phone, so a leaked reference alone reveals nothing.
- Business contact details and service catalogue live in src/lib/site.ts; tariffs are not hard-coded and will come from admin-managed tariff tables.

- Staff access: roles live in public.user_roles checked via has_role(); staff server functions verify role then use the admin client, because booking tables have no public policies.
- AI reply drafts are generated server-side in src/lib/reply-draft.server.ts and stored in booking_replies; drafts must never state prices.
- Staff permissions are defined once in src/lib/permissions.ts and enforced in every staff server function (src/lib/admin.functions.ts); UI only hides tabs.
- Booking status changes follow src/lib/booking-state.ts and are logged to booking_events; drivers are created only when staff approve an application.
- Fare estimates come only from src/lib/pricing.ts using active tariffs (city matched case-insensitively); the server recomputes and stores estimated_fare, never trusting the browser.
- Owner analytics use the admin-only analytics.view permission and paginated projected reads in admin.functions.ts; only aggregates leave the analytics endpoint, preventing capped totals and customer-contact exposure.
- Owner reports use IST booking-creation cohorts with current status, separate live backlog, and estimated booking value rather than revenue; real collections and profit require payment and expense ledgers.
- Web ERP extensions use erp.functions.ts with the existing permission map; finance amounts use integer paise and approved service bill versions, because estimates and client payment flags are not accounting evidence.
- New bookings require a database-enforced verified advance before driver-dependent statuses; existing bookings keep an explicit exemption for backwards compatibility.
- ERP action, expense, bill and support writes are audited by database triggers; scenario calculations are pure and cannot mutate live financial records.
- Razorpay checkout uses reference-and-phone authorization, approved bills and one active server-reserved order per booking; captured API-verified payments are recorded atomically and idempotently, never from client flags, to prevent duplicate collections and preserve the advance guard.
