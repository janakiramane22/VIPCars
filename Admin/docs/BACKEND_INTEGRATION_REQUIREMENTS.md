# Backend Integration Requirements

The Admin Panel frontend is wired to `apiClient` (`src/services/apiClient.js`, using `VITE_API_BASE_URL` and `credentials: "include"`) and `useApiRequest` (`src/services/useApiRequest.js`). No backend server, database, authentication service, or object storage is currently connected.

## Endpoint Prefix Note
- **Auth:** `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/change-password`
- **Core Operations:** `/vehicles`, `/enquiries`, `/sell-requests`
- **Admin Content & Config:** `/api/admin/testimonials`, `/api/admin/settings`

Ensure backend routing or reverse-proxy rules match these paths without duplicating `/api` prefixes.

## 1. Authentication & Sessions
- **Implemented on Frontend:** `AuthContext` in-memory session boundary, `apiClient` (`credentials: "include"`), `AccountSecuritySection` (`POST /auth/change-password`, `POST /auth/logout`), `/login` route placeholder.
- **Backend Required:**
  - `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` using HTTP-only, `Secure`, `SameSite` session cookies.
  - Password hashing (Argon2id/bcrypt) and `POST /auth/change-password` verifying current password.
  - Independent server-side RBAC enforcement on every protected endpoint.

## 2. Vehicles
- **Implemented on Frontend:** `GET /vehicles` (with summary/pagination metadata), `GET /vehicles/:id`, `POST /vehicles`, `PATCH /vehicles/:id` (edit & `Mark Sold` / `Mark Available`), `DELETE /vehicles/:id`, `FormData` `POST /vehicles/:id/images`, `sourceSellRequestId` prefill, and Manager-only `isMechanicVerified` boolean toggle (default `false`; missing values treated as `false`; omitted from non-Manager `PATCH` payloads).
- **Backend Required:**
  - Persistent vehicle database and object storage for vehicle photos.
  - Server-side unique ID generation/sequence enforcement (`VIP-[MODEL]-[COLOUR]-[NUMBER]`).
  - Atomic `sourceSellRequestId` linkage on `POST /vehicles` preventing duplicate vehicles per Sell Request while keeping original customer details and `conditionDisclosure` on the Sell Request.
  - Server-side `vehicles.delete` and `vehicles.availability` RBAC enforcement.
  - **`isMechanicVerified` Authorization & Public Exposure:**
    - Store `isMechanicVerified: boolean` defaulting to `false` for new and legacy records (never auto-verify existing inventory).
    - Enforce `role === "manager"` on `POST /vehicles` (if `isMechanicVerified: true`) and `PATCH /vehicles/:id` (if `isMechanicVerified` is supplied/changed), returning `403 Forbidden` for Staff attempts and preserving the stored `isMechanicVerified` value during unrelated Staff edits.
    - Expose `isMechanicVerified` on the public vehicle API so the public VIP CARS website can display the Mechanic Verified badge safely.

## 3. Customer Enquiries
- **Implemented on Frontend:** `GET /enquiries` (summary/pagination metadata), `GET /enquiries/:id`, `GET /enquiries/:id/activity`, `POST /enquiries` (Manual Add Enquiry UI at `/enquiries/new`), `PATCH /enquiries/:id`, six enquiry types (including `Test Drive` with `preferredTestDriveDate` / `preferredTestDriveTime`), `Call` / `WhatsApp` links.
- **Backend Required:**
  - Persistent enquiry storage, follow-up updates, and chronological activity history events.
  - **`POST /enquiries` (Not Yet Implemented on Backend):**
    - **Auth & RBAC:** Require authenticated HTTP-only session cookie and server-side `enquiries.manage` permission check.
    - **Required Payload Fields:** `customerName` (string, max 120), `contactNumber` (10–15 digit phone), `enquiryType` (`"Buy Vehicle" | "Sell Vehicle" | "Exchange Vehicle" | "Test Drive" | "Finance Assistance" | "General Enquiry"`).
    - **Optional Payload Fields:** `whatsappNumber` (phone), `email` (valid email), `relatedVehicleName` (string), `relatedVehicleId` (`VIP-[MODEL]-[COLOUR]-[NUMBER]`), `preferredTestDriveDate` (ISO date), `preferredTestDriveTime` (HH:mm), `notes` (string, max 1000).
    - **Validation & Persistence:** Validate all fields server-side, assign server-generated `id`/`enquiryId`, default `status` to `"New"`, persist in the enquiry database, and record an initial activity history entry.
    - **Expected Response:** `201 Created` JSON containing the created enquiry record (including `id` / `enquiryId`).

## 4. Sell & Exchange Requests (`Sell Requests`)
- **Implemented on Frontend:** Unified queue (`GET /sell-requests?includeExchange=true`), `GET /sell-requests/:id`, `PATCH /sell-requests/:id`, `DELETE /sell-requests/:id`, `All / Sell / Exchange` filtering, `customer.whatsappNumber`, `customer.email`, dedicated `vehicle.conditionDisclosure`, read-only `consent` (`accuracyConfirmed`, `contactPermission`, `inspectionAcknowledged`, `status`, `timestamp`, `version`), `Exchange Requirements`, `Reject` (required `rejectionReason`), `Add Vehicle` handoff (eligible `Sell` only), and update history.
- **Backend & Public Website Required:**
  - Public Sell Your Car submission ingestion storing customer info (`name`, `phone`, optional `whatsappNumber`, optional `email`), vehicle details, `conditionDisclosure`, explicit `consent` fields with timestamp/version, and up to 6 photos in object storage.
  - Soft-delete/archival handling on `DELETE /sell-requests/:id`, audit/update history persistence, and `linkedVehicleId` / `linkedEnquiryId` relationships.

## 5. Testimonials
- **Implemented on Frontend:** `GET /api/admin/testimonials`, `GET /api/admin/testimonials/:id`, `POST /api/admin/testimonials`, `PATCH /api/admin/testimonials/:id`, `PATCH /api/admin/testimonials/:id/status`, `DELETE /api/admin/testimonials/:id`, and `FormData` `POST /api/admin/testimonials/:id/image`.
- **Backend Required:**
  - Public endpoint `GET /api/testimonials` returning only `Published` records with verified `customerConsentConfirmed === true`.
  - Server-side `testimonials.publish`, `testimonials.delete`, consent validation, and object storage for customer photos.

## 6. Settings
- **Implemented on Frontend:** `GET /api/admin/settings`, `PATCH /api/admin/settings/{business-profile,contact-info,showroom-info,operating-hours,regional-preferences,notifications}`, and `FormData` `POST /api/admin/settings/logo`.
- **Backend Required:**
  - Persistent settings storage, logo object storage, and notification delivery services (Email/WhatsApp remain unavailable).

## 7. Future Scope (Out of Scope for V1)
- **Staff Management & Permissions:** Out of Scope for V1 (single-operator dealership). Future `/staff` endpoints and multi-user RBAC remain documented for future expansion.
- **Reports & Analytics:** Out of Scope for V1. Future server-calculated reporting and CSV/PDF export endpoints will be added when business requirements are finalized.
