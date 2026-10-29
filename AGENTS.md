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

- Staff access: roles live in public.user_roles; staff server functions read active_employee_roles() to require an active employee record before privileged reads, because suspension must revoke every ERP endpoint, not merely hide navigation.
- AI reply drafts are generated server-side in src/lib/reply-draft.server.ts and stored in booking_replies; drafts must never state prices.
- Staff permissions are defined once in src/lib/permissions.ts and enforced in every staff server function (src/lib/admin.functions.ts); UI only hides tabs.
- Booking status changes follow src/lib/booking-state.ts and are logged to booking_events; drivers are created only when staff approve an application.
- Fare estimates come only from src/lib/pricing.ts using active tariffs (city matched case-insensitively); the server recomputes and stores estimated_fare, never trusting the browser.
- Owner analytics use the explicit analytics.view permission and paginated projected reads in admin.functions.ts; only aggregates leave the analytics endpoint, preventing capped totals and customer-contact exposure.
- Owner reports use IST booking-creation cohorts with current status, separate live backlog, and estimated booking value rather than revenue; real collections and profit require payment and expense ledgers.
- Web ERP extensions use erp.functions.ts with the existing permission map; finance amounts use integer paise and approved service bill versions, because estimates and client payment flags are not accounting evidence.
- New bookings require a database-enforced verified advance before driver-dependent statuses; existing bookings keep an explicit exemption for backwards compatibility.
- ERP action, expense, bill and support writes are audited by database triggers; scenario calculations are pure and cannot mutate live financial records.
- Razorpay checkout uses reference-and-phone authorization, approved bills and one active server-reserved order per booking; captured API-verified payments are recorded atomically and idempotently, never from client flags, to prevent duplicate collections and preserve the advance guard.
- Customer, driver and employee login pages reuse LoginExperience and existing identities; the managed authenticated layout remains unchanged, while server authorization determines accessible records and destinations.
- Workforce endpoints live in workforce.functions.ts; employee reviews/tasks are private, direct-manager scoped or explicitly company-authorized, audited and independently approved with immutable approved records to prevent self-approval and fabricated performance.
- Driver web access requires a staff-controlled unique driver_accounts link matching an approved application's email; portal reads filter by the linked driver ID and never return unrelated booking or finance records.
- Customer account documents, transactions and support use customer.functions.ts and customer_user_id-scoped booking IDs, preserving reference-and-phone checkout rather than broadening public access.
- ERP uses its own sidebar shell and suppresses public chrome only in workspaces; supplied reference tokens remain centralized in styles.css so operational functionality and presentation stay separate.
