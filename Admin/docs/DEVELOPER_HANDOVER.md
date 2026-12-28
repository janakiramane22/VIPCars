# Developer Handover

## Project Status (Stage 20.15)
- **Stages 01–19:** Initial Admin Panel architecture, JavaScript/JSX + CSS Modules + Native Fetch + HTML5/JS validation + ESLint Flat Config migration, and repository cleanup complete.
- **Stages 20.8–20.14:** API integration contracts, loading/error/empty states, cross-module integration, and SELL/EXCHANGE business requirements gap closure (`customer.whatsappNumber`, `customer.email`, `vehicle.conditionDisclosure`, read-only `consent.*`) implemented across all six active V1 modules.
- **Stage 20.15:** Final regression fixes (`ConfirmDialog` `children` rendering and `tone="danger"` prop alignment) and handover documentation updates complete.

## Active V1 Modules (Frontend Implemented)
1. **Dashboard (`/`)** — Five summary cards (`Total Vehicles`, `Available Vehicles`, `Sold Vehicles`, `Customer Enquiries`, `Total Sell Requests` including SELL + EXCHANGE) reading backend summary/pagination metadata; `Quick Actions` (`Add Vehicle`, `Vehicle Inventory`, `Customer Enquiries`, `Sell Requests`); `Recent Inventory` (top 5, linking to `/vehicles/:id/edit`); `Recent Enquiries` (top 5, clickable to `/enquiries/:id`).
2. **Vehicle Inventory (`/vehicles`, `/vehicles/new`, `/vehicles/:id/edit`)** — Search, filters, INR formatting, `VIP-[MODEL]-[COLOUR]-[NUMBER]` ID validation, `Mark Sold` / `Mark Available` (`PATCH /vehicles/:id`), permission-gated `Delete` (`DELETE /vehicles/:id`), `FormData` image upload (`POST /vehicles/:id/images`), and `sellRequestId` prefill (six-section `VehicleForm`, keeping `sellingPriceInr` empty and blocking `Exchange`, `Rejected`, and duplicate requests).
3. **Customer Enquiries (`/enquiries`, `/enquiries/:id`)** — All six enquiry types (including `Test Drive` with preferred date/time), summary metadata, `Call` (`tel:`) and `WhatsApp` (`wa.me`) actions, follow-up updates (`PATCH /enquiries/:id`), and activity timeline (`GET /enquiries/:id/activity`). Staff assignment is deferred for V1; manual Add Enquiry remains inactive pending client confirmation.
4. **Sell Requests (`/sell-exchange`, `/sell-exchange/:id`, `/sell-requests`, `/sell-requests/:id`)** — Unified `SELL` + `EXCHANGE` queue, `All / Sell / Exchange` type filter, status/brand/search filters, `customer.whatsappNumber` & `customer.email`, dedicated `Vehicle Condition Disclosure`, read-only `Customer Consent`, `Exchange Requirements`, `Call`/`WhatsApp`, `Add Vehicle` (eligible `Sell` only), `Reject` (required reason), `Delete` confirmation, and update history.
5. **Testimonials (`/testimonials`, `/testimonials/new`, `/testimonials/:id`, `/testimonials/:id/edit`)** — Listing, summary counts, detail, create/edit (`POST` / `PATCH`), `FormData` photo upload (`/api/admin/testimonials/:id/image`), `customerConsentConfirmed === true` enforcement, and publish/unpublish/delete confirmations.
6. **Settings (`/settings`)** — Hydrates from `GET /api/admin/settings`, saves 6 dealership sections (`PATCH /api/admin/settings/*`), uploads logo (`POST /api/admin/settings/logo`), tracks dirty state against loaded baselines, preserves verified VIP CARS defaults, and wires `POST /auth/change-password` and `POST /auth/logout`.

## Out of Scope for V1 (Future Enhancements)
- **Test Drives (Standalone Module):** Consolidated into **Customer Enquiries** for V1 (`Test Drive` enquiry type). Standalone `/test-drives` routes are removed from active V1 navigation.
- **Staff Management & Permissions:** Out of Scope for V1 — The dealership will initially be managed by one person. Staff accounts, role-based permissions and multi-user management may be introduced in a future version as the business expands.
- **Reports & Analytics:** Out of Scope for V1 — Reporting and analytics capabilities will be considered for a future version based on business requirements.

## Next Implementation Priorities (Backend, Public Website & Client)
1. **Backend Integration:** Implement HTTP-only cookie auth (`/auth/login`, `/auth/logout`, `/auth/me`, `/auth/change-password`), database persistence, object storage, server-side RBAC, and align endpoint prefixes (`/vehicles`, `/enquiries`, `/sell-requests`, `/api/admin/testimonials`, `/api/admin/settings`). Set `VITE_API_BASE_URL` in `.env`.
2. **Public Website Updates (`VIP-CARS`):** Add separate `whatsappNumber`, `email`, `conditionDisclosure`, and explicit `consent` checkboxes (`accuracyConfirmed`, `contactPermission`, `inspectionAcknowledged`) to the public Sell Your Car form, and connect it to the shared backend.
3. **Client Confirmations:** Confirm whether manual Add Enquiry should be enabled, verify Sunday operating hours, and provide official business email and website URL.
4. **Live QA:** Run full end-to-end browser and API testing across desktop (1440px), tablet (768px), and mobile (375px) viewports once the backend is connected.
