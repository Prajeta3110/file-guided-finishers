# Prajeta — website, web ERP and integrated owner intelligence

## Existing project
- The public website already provides service pages, booking/enquiry/contact forms, driver applications and reference-plus-phone tracking.
- The web ERP already has authenticated staff roles, bookings and assignment, manual driver approval, tariffs, quote enquiries and editable AI reply drafts.
- The owner overview uses actual booking, tariff and driver records for trends, reports, exports and operational priorities. Monetary figures are estimates, not recognised revenue or profit.
- All of these share the existing Lovable Cloud records and TanStack routing. The current investigation found no implemented payment ledger, invoice module, gateway checkout or native Android app.

## Scope reset and preservation
**Deliver only the public website, web ERP and integrated Business Owner Dashboard/BI.** Stop Android, Expo, native screens and mobile-specific workflows, including the proposed customer-app safety work. Keep the website and ERP usable in mobile browsers.

Preserve existing files, records, URLs, sign-in, shared services and deployment configuration. Do not rebuild, rename or delete shared resources. Do not add or replace a payment provider without separate explicit approval. The earlier Android plan is superseded.

## 1. Audit and polish the public website
- Retain all working enquiry and booking flows connected to the ERP.
- Audit the uploaded brief against existing pages; add applicable missing service/area content incrementally, without inventing tariffs, availability, reviews or company credentials.
- Preserve Prajeta’s existing colours and contacts; improve navigation, forms, error states, accessibility and mobile-browser layouts where needed.
- Separate requests from confirmed bookings. Keep quoted-on-confirmation pricing where no tariff exists.

## 2. Complete operational ERP workflows
- Improve booking queues, scheduling, allocation/reassignment, exceptions and auditable timelines. Staff can record acceptance/rejection without requiring a driver app.
- Extend approved-driver profiles with private document review, availability/service areas, assignment history and complaint/incident records.
- Add integrated customer/corporate directories, enquiries, support and complaint resolution using existing booking/customer records, not a disconnected CRM.
- Extend configured service packages and city pricing where supported. No invented discount, coupon, payout or earning rules.
- Reuse the current server-enforced permission system; add narrow finance, support and management permissions only where required.

## 3. Service-based billing and financial records
- Add staff-approved, versioned fare line items tied to the selected service: packages, overtime, night charges and configured allowances; quote-based services use approved quotations.
- Retain the earlier **mandatory 40% advance** requirement. Where a fare is unavailable, staff quotes first; a request is not confirmed until the required advance is verified. Preserve existing bookings through an explicit compatibility policy rather than silently changing their status.
- Track payments, failures/pending attempts, refunds, advance receipts, balance due and gateway settlement/reconciliation records separately from booking status.
- Generate numbered downloadable PDF invoices from reviewed billing snapshots. Show service/trip details, configured taxes, paid advances and balance; keep advance receipts separate from final invoices.
- Collect legal billing identity and applicable tax configuration before issuing tax invoices. Do not invent GST registration, rates, legal addresses or accounting policy.
- Issued invoices are immutable; corrections use auditable adjustments/credit notes.
- Add expense categories and expense records, fixed/variable classification, driver/partner payable obligations and corporate receivables. Never infer payouts or costs from unsupported assumptions.
- Gateway integration remains a separate approval dependency. No payment may be labelled successful from a client screen or manual unverified flag.

## 4. Integrated financial and operational BI
Extend the existing owner overview, not a separate dashboard, with:
- Defined, period-labelled KPIs and city/service/status/customer-segment filters.
- Distinct estimated booking value, approved booking value, recognised revenue, cash received, refunds, operating expenses, receivables/payables and reconciliation coverage.
- Daily through annual trends, city/service comparisons, booking-level drill-down and exportable reports, subject to permissions.
- Receivables/payables ageing, direct costs and contribution margin where source records support them.
- Profit, cash flow, budget comparisons, break-even and forecasts only when the required records and accounting assumptions exist; otherwise display a clear data-quality warning rather than zero or invented values.
- Driver assignment/activity indicators accurately labelled; do not call assignment counts time-based utilisation without working-time data.

## 5. Recommendations, action register and cost scenarios
- Extend operational priorities into evidence-backed recommendations showing the issue, reporting period, source metrics, action, assumptions/confidence and success metric.
- Provide an owner-controlled register with priority, assigned employee/department, start date, deadline, approval/progress, expected benefit, actual result and supporting report.
- Estimated savings or impacts require evidence; no AI-generated statement is presented as a verified fact.
- Cost analysis shows classified costs, trends and cost per booking where data supports the calculation.
- Add isolated pricing/cost scenario comparisons. Clearly label assumptions; simulations never update live tariffs, bookings or financial records automatically.

## Technical implementation
- Apply additive schema changes with explicit grants and restrictive row access; preserve existing tables and generated configuration.
- Reuse existing bookings, tariffs, roles and event history. Keep internal ERP actions in authenticated server functions and verify permission before privileged access.
- Financial mutations and booking state/event updates need transactional checks to prevent races and partial audit records.
- Gateway callbacks, if separately approved, verify signatures, amounts, currency and transaction ownership; idempotency prevents duplicate credits. Keep secrets server-only.
- Financial reporting uses paginated, projected source reads and authorised drill-downs. Tests document calculation basis and reporting periods.
- Maintain INR/IST reporting and safe exports. Do not expose customer contacts or private documents through aggregate reporting.

## Validation and delivery
- Run the existing automated tests and add tests for each introduced financial, access and state rule, including the 40% advance.
- Test website requests, staff allocation/review, invoice totals/history, expense/payable records, action approvals, role boundaries and owner calculations against source records.
- Test real signed-in flows with temporary records and clean them up. The preview’s automatic compilation checks must pass; do not claim unperformed tests passed.
- Deliver incrementally in working web/ERP modules. Report completed items, unverified integrations and dependencies after each implementation batch.

## External dependencies
- No payment gateway is currently verified as integrated. Built-in payments were found unavailable for this India-based service; any alternative such as Razorpay requires your explicit approval and secure test/live setup.
- Legal invoice details, tax treatment, expense/payout policies and accounting recognition rules are needed before compliant financial release.
- Email alerts still require a verified sender domain.
- Native apps and Play Store packaging are no longer deliverables.
