# VIP CARS — Backend Developer Integration Specification

> **Verification Scope:** Derived from static inspection of `VIP-CARS/vipcars/src/` and `Admin/src/`. No live backend is connected or included in this package.

---

## 1. Endpoint Prefix Architecture
Admin (`Admin/src/services/apiClient.js`, `credentials: "include"`) calls two path conventions:
- **Root-relative paths:** `/auth/*`, `/vehicles*`, `/finance-enquiries*`, `/sell-requests*`, `/dashboard/follow-ups`
- **`/api/admin`-prefixed paths:** `/api/admin/buy-enquiries*`, `/api/admin/customers*`, `/api/admin/testimonials*`, `/api/admin/settings*`
- **Public Website (`VIP-CARS/vipcars/src/`):** All public calls use `/api/public/*` via `VITE_PUBLIC_API_BASE_URL` without credentials.

---

## 2. Public Website Endpoints (`VITE_PUBLIC_API_BASE_URL`)

| Method | Exact Path | Source File | Contract Summary |
|---|---|---|---|
| `GET` | `/api/public/vehicles` | `publicVehicleApi.ts` | Return `{ items }` with `availability === "Available"` only; strip `privateSeller` and `internalNotes` |
| `GET` | `/api/public/vehicles/:id` | `publicVehicleApi.ts` | Return `PublicApiVehicle` if `Available`; do not expose Reserved/Sold vehicles |
| `GET` | `/api/public/vehicle-filters` | `publicVehicleApi.ts` | Return `{ categorySettings, ...rangePresets }` |
| `GET` | `/api/public/form-options` | `publicFormOptionsApi.ts` | Return enabled public dropdown categories |
| `GET` | `/api/public/settings` | `publicSettingsApi.ts` | Return public showroom profile allowlist (`PublicShowroomSettings`) |
| `GET` | `/api/public/testimonials` | `publicTestimonialsApi.ts` | Return `{ items }` where `status === "Published"` and `customerConsentConfirmed === true` |
| `POST` | `/api/public/buy-enquiries` | `buyEnquiryApi.ts` | Request: `{ vehicleId, customerName, mobileNumber, consentAccepted: true, consentVersion: "1.0", source: "WEBSITE" }` → Response: `{ id, status: "Pending", submittedAt }` |
| `POST` | `/api/public/sell-requests` | `enquiryApi.ts` | Request: `{ type: "Sell", status: "Pending", submittedAt, customer, vehicle, conditionDisclosure, consent }` → Response: `{ enquiryId, status: "Pending", submittedAt, uploadToken, photoUploadStatus }` |
| `POST` | `/api/public/sell-requests/:id/photos` | `enquiryApi.ts` | `multipart/form-data` field `"photos"`, header `X-Upload-Token` → `{ enquiryId, photoUploadStatus, uploadedCount, totalCount }` |
| `PATCH` | `/api/public/sell-requests/:id/photo-status` | `enquiryApi.ts` | Header `X-Upload-Token`, body `{ photoUploadStatus: "failed" \| "pending" }` |
| `POST` | `/api/public/finance-enquiries` | `financeApi.ts` | Request: `{ customerName, phone, selectedCarId, carLabel, vehiclePrice, downPayment, tenureMonths, interestRate, estimatedEmi, employmentType, incomeRange, message, consent }` → `{ enquiryId, status: "Pending Review", submittedAt }` |

---

## 3. Admin Panel Endpoints (`VITE_API_BASE_URL`, `credentials: "include"`)

| Method | Exact Path | Source File | Contract Summary |
|---|---|---|---|
| `GET` | `/auth/me` | `AuthContext.jsx` | `{ user }` or `401` |
| `POST` | `/auth/login` | `AuthContext.jsx` | `{ email, password }` → sets HTTP-only cookie, returns `{ user }` |
| `POST` | `/auth/logout` | `AuthContext.jsx` | Clears session cookie |
| `POST` | `/auth/change-password` | `AccountSecuritySection.jsx` | `{ currentPassword, newPassword }` |
| `GET` | `/dashboard/follow-ups` | `DashboardPage.jsx` | `{ summary, overdueItems, upcomingItems }` |
| `GET` | `/vehicles` | `VehicleInventoryPage.jsx`, `DashboardPage.jsx` | All vehicles + summary |
| `GET` | `/vehicles/:id` | `VehicleDetailPage.jsx`, `EditVehiclePage.jsx` | Single vehicle detail |
| `POST` | `/vehicles` | `VehicleForm.jsx` | Create vehicle |
| `PATCH` | `/vehicles/:id` | `VehicleForm.jsx`, `VehicleInventoryPage.jsx` | Update fields, availability, mechanic check, or `retainedImageIds` |
| `POST` | `/vehicles/:id/images` | `VehicleForm.jsx` | Multipart field `"images"` → `{ uploaded }` or `{ images }` |
| `DELETE` | `/vehicles/:id` | `VehicleInventoryPage.jsx` | Delete vehicle (`vehicles.delete`) |
| `GET` | `/api/admin/buy-enquiries` | `BuyRequestsPage.jsx`, `DashboardPage.jsx`, `VehicleEnquiryHistorySection.jsx` | List + `{ summary: { total, pending, contacted, interested, closed } }` |
| `GET` | `/api/admin/buy-enquiries/:id` | `BuyRequestDetailPage.jsx` | Detail + `insights` |
| `PATCH` | `/api/admin/buy-enquiries/:id/status` | `buyRequestsApi.js` | `{ status: "Pending" \| "Contacted" \| "Interested" \| "Closed" }` |
| `PATCH` | `/api/admin/buy-enquiries/:id` | `buyRequestsApi.js` | Update Buy Request |
| `POST` / `PATCH` | `/api/admin/buy-enquiries/:id/notes` & `/:noteId` | `BuyRequestDetailPage.jsx`, `AddNoteModal.jsx` | Internal notes & follow-ups |
| `GET` | `/sell-requests` (`?includeExchange=false`) | `SellExchangePage.jsx`, `DashboardPage.jsx` | List + summary |
| `GET` | `/sell-requests/:id` | `SellExchangeDetailPage.jsx` | Detail + private photos + `insights` |
| `PATCH` | `/sell-requests/:id` | `SellExchangePage.jsx`, `SellExchangeDetailPage.jsx` | `{ status: "Verified" }` / `{ status: "Enquiry", followUpNotes }` / `{ status: "Rejected", rejectionReason }` |
| `DELETE` | `/sell-requests/:id` | `SellExchangePage.jsx`, `SellExchangeDetailPage.jsx` | Permanent delete (`exchange.delete`); separate from rejection |
| `POST` / `PATCH` | `/sell-requests/:id/notes` & `/:noteId` | `SellExchangeDetailPage.jsx` | Internal notes |
| `GET` | `/finance-enquiries` | `FinanceEnquiriesPage.jsx`, `DashboardPage.jsx`, `VehicleEnquiryHistorySection.jsx` | List + summary |
| `GET` | `/finance-enquiries/:id` | `FinanceEnquiryDetailPage.jsx` | Detail + `insights` |
| `PATCH` | `/finance-enquiries/:id` | `FinanceEnquiryDetailPage.jsx` | `{ eligibilityStatus, contactStatus, internalNotes }` |
| `POST` / `PATCH` | `/finance-enquiries/:id/notes` & `/:noteId` | `FinanceEnquiriesPage.jsx`, `FinanceEnquiryDetailPage.jsx` | Internal notes |
| `GET` | `/api/admin/customers` | `CustomersPage.jsx` | `?search=&sort=` |
| `GET` | `/api/admin/customers/:customerId/history` | `CustomerDetailPage.jsx` | `{ customer, timeline }` across Buy, Sell, and Finance |
| `GET` | `/api/admin/testimonials` | `TestimonialsPage.jsx` | List + summary |
| `GET` | `/api/admin/testimonials/:id` | `TestimonialDetailPage.jsx`, `EditTestimonialPage.jsx` | Single testimonial |
| `POST` / `PATCH` / `DELETE` | `/api/admin/testimonials` & `/:id` | `TestimonialForm.jsx`, `TestimonialsPage.jsx` | Create / update / delete |
| `POST` | `/api/admin/testimonials/:id/image` | `TestimonialForm.jsx` | Multipart field `"image"` |
| `GET` | `/api/admin/settings` | `SettingsPage.jsx` | All settings sections |
| `PATCH` | `/api/admin/settings/business-profile` | `BusinessProfileSection.jsx` | Business profile + `removeLogo` |
| `POST` | `/api/admin/settings/logo` | `BusinessProfileSection.jsx` | Multipart field `"logo"` |
| `PATCH` | `/api/admin/settings/contact-info` | `ContactInfoSection.jsx` | Contact info |
| `PATCH` | `/api/admin/settings/showroom-info` | `ShowroomInfoSection.jsx` | Showroom address & map |
| `PATCH` | `/api/admin/settings/operating-hours` | `OperatingHoursSection.jsx` | `{ days }` |
| `PATCH` | `/api/admin/settings/notifications` | `NotificationPreferencesSection.jsx` | `{ rules }` |
| `PATCH` | `/api/admin/settings/regional-preferences` | `RegionalPreferencesSection.jsx` | `{ language }` |
| `GET` / `PUT` | `/api/admin/settings/vehicle-filters` | `WebsiteVehicleFiltersCard.jsx`, `VehicleInventoryPage.jsx` | Public filter configuration |
| `GET` / `PUT` | `/api/admin/settings/form-options` | `FormOptionsSection.jsx`, `useFormOptions.js` | Form dropdown options |

---

## 4. Permissions, Statuses & Pending Decisions
- **RBAC (`Admin/src/types/permissions.js`):** Enforce `buyRequests.*`, `enquiries.*`, `exchange.*`, `vehicles.*`, `customers.*`, `testimonials.*`, `settings.*`, `dashboard.view`, `staff.*`, `reports.*` server-side. Staff CRUD (`/api/admin/staff`) is **not currently called** by any active Admin UI component.
- **CORS & Cookies:** Exact-origin CORS allowlist; `Access-Control-Allow-Credentials: true` for Admin; `X-Upload-Token` allowed for Public Sell photo upload.
- **Pending Client Approvals:** PII retention periods, Sell photo deletion on rejection vs. deletion, final consent wording/version, and Staff CRUD scope.
- **Pending Developer Confirmations:** Server-side Sell photo count/size/total multipart limits, password complexity rules, `GET /api/public/vehicles/:id` error code for Reserved/Sold vehicles, and prefix standardization.
