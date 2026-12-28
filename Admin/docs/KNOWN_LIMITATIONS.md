# Known Limitations

1. **No Connected Backend or Database:** `VITE_API_BASE_URL` is unset (`.env` absent; `.env.example` empty). All summary metrics display `—` (`Awaiting backend data`) and data tables show honest unconnected-backend states.
2. **No Persistent Authentication:** `AuthContext` has no active session until `VITE_API_BASE_URL` and backend `/auth/*` endpoints are connected; `/login` currently uses `ModulePlaceholder`.
3. **No Persistent Image Storage:** Vehicle photos, business logo, and testimonial customer photos use temporary in-memory `URL.createObjectURL` previews until backend object storage endpoints (`POST /vehicles/:id/images`, `POST /api/admin/testimonials/:id/image`, `POST /api/admin/settings/logo`) are connected.
4. **Public Website Sell Your Car Gaps:** The separate public website (`VIP-CARS`) does not yet collect separate `whatsappNumber`, `email`, dedicated `vehicle.conditionDisclosure`, or explicit `consent` checkboxes (`accuracyConfirmed`, `contactPermission`, `inspectionAcknowledged`).
5. **Client Confirmations Pending:** Manual Add Enquiry in Customer Enquiries, Sunday operating hours, and official business email/website URL require explicit client confirmation before activation or publication.
6. **No Real Email/WhatsApp Notification Delivery:** Notification preferences are UI configuration only; Email and WhatsApp delivery integrations are marked unavailable.
7. **Out-of-Scope V1 Modules:** Staff Management & Permissions and Reports & Analytics are out of scope for V1 (single-operator dealership). Test Drive enquiries are consolidated into Customer Enquiries rather than a standalone module.
8. **Live Browser, Backend & Automated Test Verification:** No unit/integration test script is configured in `package.json`, live backend integration is **NOT VERIFIED**, and live browser QA is **NOT VERIFIED** (`DevToolsActivePort` unavailable in this environment).
