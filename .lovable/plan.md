# Prajeta — customer, driver, safety and billing phase

## Delivery boundary
The requested destination is **two Play Store Android apps**, sharing Prajeta’s existing records and ERP. This Lovable project supports web software, not native Android app development or Play Store packaging. Build the shared services and ERP modules here, and prepare an Android-app implementation handoff for a separate native project. Do not substitute installable web apps or present mockups as completed Android apps.

## 1. Customer experience
- Service selection, trip details, fare review, booking requests, trip status, payment history and downloadable bills/invoices.
- Use configured tariffs; when none exists, save an enquiry and let staff approve the fare before requesting payment.
- Show the approved fare, **mandatory 40% advance**, amount paid and remaining balance clearly. An enquiry is not a confirmed booking.
- Confirm a booking only after the provider verifies receipt of the required advance. Driver allocation still requires manual operational approval.

## 2. Driver experience
- Manually approved drivers receive account access linked to their driver record; no self-approval or automatic verification.
- Assigned trips, trip details, accept/decline, navigation shortcut and permitted arrival/start/completion updates.
- Drivers see only trips assigned to them, with customer details restricted to operational need. Declines return to staff for reassignment.
- Availability settings and assigned-trip history. Do not invent driver earnings or payout rules.

## 3. Easily accessible safety controls
- Persistent, clearly labelled **SOS** and **Share location** controls on customer trip screens, with large tap targets and screen-reader names.
- SOS opens an emergency panel with emergency calling and Prajeta support, plus a recorded alert for staff. Clearly distinguish a recorded alert from a connected emergency call; never imply automatic dispatch or guaranteed response.
- Location sharing is opt-in, trip-scoped and stoppable. Provide a one-tap current-location share shortcut and permission-denied fallback.
- Live location links expire and can be revoked; only authorised recipients can view shared trip location. Do not promise background tracking until implemented and tested in the separate Android project.
- ERP safety queue records alert time, booking, available location and acknowledgement/resolution history.

## 4. Payment gateway and advance enforcement
Lovable’s built-in providers are not available for this India-based driver-service business. **Propose Razorpay**, consistent with the original brief, subject to your approval and a verified Razorpay account.

- Start with test payments; live payments require the provider’s verification and live credentials.
- Calculate payment amounts on the server from the staff-approved fare, in integer paise. Round the 40% advance upward to the next paise; balance equals the final total minus verified collections.
- Verify payment signatures/webhooks, amount, currency and booking linkage before crediting money. Duplicate callbacks must not double-count collections.
- Support pending, failed and cancelled checkout, retries, advance receipts, remaining-balance collection and refund records. A checkout success screen alone cannot confirm payment.
- Protect bookings from assignment/confirmation bypass while the mandatory advance is unpaid; handle existing bookings explicitly rather than silently reclassifying them.

## 5. Service-based billing and invoices
- Build ERP billing views tied to the selected service and its configured tariff: hourly/full-day packages, overtime, night charges and configured outstation allowances; quote-based monthly, permanent, corporate and event services use staff-approved line items.
- Do not invent rates, extra charges, GST percentages or legal business details. Store configurable billing identity, address, tax-registration information and tax treatment before issuing tax invoices.
- Staff review draft bills; customers see the approved bill, paid advance and balance. Changes to an approved fare require a new version and customer acceptance before additional collection.
- Generate numbered PDF invoices with service/trip particulars, line items, applicable configured taxes, total, collections and balance; keep advance receipts separate from final invoices.
- Issued invoices retain an immutable billing snapshot. Corrections use auditable adjustments/credit notes, not silent edits or deletion.
- Finance/owner staff receive billing permissions; operational staff cannot alter payment records directly.
- Extend owner reporting with **verified collections and outstanding balances**. Do not label estimated fares as revenue or show profit without an expense ledger.

## Technical implementation
- Reuse existing bookings, tariffs, manual driver approvals, permissions and booking-event history; add payment, invoice, safety and account-link records through additive changes.
- Keep ERP/internal actions in authenticated server functions. Add separately authenticated external endpoints for native apps, verifying caller identity and ownership; payment webhooks verify provider signatures.
- Link approved drivers to authenticated accounts securely. Never derive staff/driver privileges from user-editable account fields.
- Keep provider credentials server-only; signed location links must not reveal booking or contact details to unauthorised callers.
- Provide the separate Android project with screen specifications, data contracts, sign-in flow, payment/safety integration requirements and release checklist. Native source, APK/AAB delivery and Play Store submission are separate work outside this supported project.

## Validation and acceptance
- Tests assert the 40% rule, rounding, unpaid-booking rejection, quote-before-payment, driver ownership, permission limits, payment replay protection, invoice totals and location expiry/revocation.
- Exercise real signed-in customer and approved-driver flows with temporary records; test staff quote → advance checkout → verified payment → assignment → completion → final bill and balance.
- Test SOS acknowledgement and sharing permission failures. Verify invoice PDF download and unchanged issued invoice history.
- Clean up test records. Report native Android and live-provider checks as unverified until performed in their actual environments.

## Approvals and external requirements
- Approving this plan approves the proposed **Razorpay** approach, not any purchase or live charge. Secure payment setup follows separately; never paste credentials into chat.
- Razorpay test/live setup and legal billing details are needed before payment/invoice release.
- A separate Android development environment and Play Store developer account are required for the two native apps; this plan does not claim those apps can be packaged inside Lovable.
- Existing owner email alerts remain separately blocked on a verified sender domain.