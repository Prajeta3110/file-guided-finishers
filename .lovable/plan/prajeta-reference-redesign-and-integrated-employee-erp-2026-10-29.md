# Prajeta reference redesign and integrated employee ERP

## What will change
- Match the supplied customer, driver and ERP screenshots: Inter typography, neutral surfaces, red actions, compact data tables, ERP sidebar and clear status indicators.
- Retain Prajeta, existing services, contact information, public URLs, bookings, AI drafts, tariffs, billing, Razorpay and the verified 40% advance rule.
- Adapt the supplied customer/driver app screens into web experiences only. No Android or Expo projects.

## 1. Shared design and website
- Translate the supplied HTML/design tokens into the current design system, without copying its standalone framework setup.
- Refresh public navigation, booking experience and existing pages consistently. Use supplied relevant photographs where appropriate.
- Keep actual tariff-backed pricing. Exclude the mockups' invented prices, ratings, availability, credentials, telemetry and performance claims.

## 2. Three secure login experiences
- Add `/customer/login`, `/driver/login` and `/employee/login`, sharing the current identity provider and supported sign-in methods.
- Preserve `/auth` and existing account/staff URLs. Route authenticated users to the appropriate authorized workspace.
- Customer access remains limited to their own bookings, payment/bill information and support.
- Add a driver web workspace with identity-linked, own-profile and assigned-booking reads. Unapproved/unlinked accounts cannot access dispatch or other drivers' data.
- Include supported account recovery, clear errors, session expiry and logout without introducing duplicate identities.

## 3. Reference-matched ERP
- Replace the horizontal ERP navigation with the reference's desktop sidebar and compact workspace toolbar; adapt navigation for smaller screens.
- Apply the same visual system to bookings/dispatch, drivers, customers/support, finance, tariffs, quotes, actions and owner reports.
- Display only recorded information. Do not implement fake GPS, auto-assignment, instant driver activation or payout promises from sample screens.

## 4. Employees, hierarchy and performance
- Extend the existing ERP with employee IDs, designation, department, reporting manager, employment/account status and an owner employee record.
- Model Owner authority explicitly alongside existing administration roles, preserving current access during migration.
- Add configurable employee/role KRAs, KPI definitions, units, targets, actuals, weights, reporting periods, data sources, reviewer comments and approval status.
- Validate review weight totals before finalization; keep missing actuals distinct from zero. Use ERP-derived measurements only where timestamps and ownership provide reliable evidence.
- Add private performance views, reporting hierarchy and improvement/action links. Restrict employee management, role changes and approvals on the server.
- Connect task delegation, manager visibility, evidence, overdue tracking and audited approvals; viewing a financial record must not allow its approval.

## 5. Integrated owner intelligence
- Preserve current operational and financial reports and add employee/department performance where data exists.
- Add relevant filters and authorized drill-downs, calculation/source/period context and incomplete-data warnings.
- Continue distinguishing booking estimates, approved bills, verified cash, refunds, expenses and balances. No unsupported profit, forecast or budget results.

## Technical implementation
- Keep TanStack Start, existing Cloud database/auth, permission map and server-function boundaries.
- Use additive migrations for employee identity links, hierarchy and review records with explicit grants, private access and audit logging. Do not rename/delete current tables or APIs.
- Reuse existing billing/payment records, role checks and booking-state rules. Private driver documents require owner-scoped storage authorization.
- Implement incrementally: visual foundation and navigation, login/driver access, employee and performance records, then integrated reporting.

## Validation and limitations
- Compare the finished views against every supplied screenshot on desktop and mobile-browser sizes.
- Run existing regression tests plus concrete role/privacy, review-weight, approval and driver-assignment tests.
- Verify signed-in customer, driver and employee flows with temporary records; clean up test data.
- The uploaded master prompt ends mid-sentence at “Do not create hard”; all complete requirements above are covered.
- A real Razorpay test payment/webhook, sender-domain email alerts, statutory invoice details and accounting policies remain external prerequisites, not fabricated completed features.