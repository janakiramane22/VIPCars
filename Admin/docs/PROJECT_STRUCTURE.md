# Project Structure

## Top-Level Layout

```text
Admin/
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── docs/
│   ├── README.md
│   ├── DEVELOPER_HANDOVER.md
│   ├── ARCHITECTURE.md
│   ├── PROJECT_STRUCTURE.md
│   ├── BACKEND_INTEGRATION_REQUIREMENTS.md
│   ├── PERMISSIONS_REFERENCE.md
│   ├── KNOWN_LIMITATIONS.md
│   ├── QA_REPORT.md
│   └── archive/
│       ├── backups/
│       └── stage-reports/
├── public/
└── src/
    ├── main.jsx
    ├── app/
    ├── components/
    ├── features/
    ├── services/
    ├── styles/
    ├── types/
    └── utils/
```

## `src/` Directory Breakdown

### `src/app/`
- `App.jsx` — Root providers (`LanguageProvider`, `AuthProvider`, `RouterProvider`).
- `navigation.js` — Sidebar navigation groups (`Inventory`, `Customer Requests`, `Administration`).
- `router.jsx` — `createBrowserRouter` route tree for all admin modules and fallback `*`.
- `auth/AuthContext.jsx`, `auth/useAuth.js` — In-memory auth session boundary and `useAuth` / `usePermission` hooks.
- `i18n/LanguageContext.jsx`, `i18n/useLanguage.js` — In-memory `en` / `ta` language state.
- `layouts/AdminLayout.jsx`, `layouts/AdminLayout.module.css`, `layouts/AuthLayout.jsx`, `layouts/AuthLayout.module.css` — Application shell and auth shell.

### `src/components/`
- `ModulePlaceholder.jsx` — Route placeholder used for `/login` and `*`.
- `ui/` — Reusable CSS-Module primitives: `Badge`, `Button`, `Card`, `ConfirmDialog`, `Input`, `PageHeader`, `Select`, `StatePanel`, `Textarea` (`*.jsx` + `*.module.css`).

### `src/features/` (Active V1 Modules)
- `dashboard/` — Dashboard overview, 5 metric cards, quick actions, recent inventory/enquiries tables.
- `vehicles/` — Inventory listing, filters, `AddVehiclePage`, `EditVehiclePage`, `VehicleForm`, JS validation schema, INR formatters.
- `enquiries/` — Customer Enquiries listing (including `Test Drive` enquiry type and preferred date/time display), filters, `EnquiryDetailPage`, `EnquiryFollowUpForm`, Indian date/phone formatters.
- `sell-exchange/` — Sell Requests Submission Queue (`/sell-exchange`, `/sell-requests`), filters, `SellExchangeDetailPage` (customer submission fields, photo gallery, Call/WhatsApp actions, Add Vehicle integration, Reject/Delete), `SellExchangeReviewForm`.
- `testimonials/` — Testimonials listing, filters, `AddTestimonialPage`, `EditTestimonialPage`, `TestimonialDetailPage`, `TestimonialForm`, `TestimonialPreviewCard`.
- `settings/` — 8 settings sections (`BusinessProfileSection`, `ContactInfoSection`, `ShowroomInfoSection`, `OperatingHoursSection`, `RegionalPreferencesSection`, `NotificationPreferencesSection`, `AccountSecuritySection`, `SystemConfigurationSection`).

### `src/features/` (Out of Scope for V1 — Retained Reference Only)
- `test-drives/` — Consolidated into `enquiries/` for V1; routes removed from active V1 navigation.
- `staff/` — Out of Scope for V1 (single-operator dealership); routes removed from active V1 navigation.
- `reports/` — Out of Scope for V1; routes removed from active V1 navigation.

### `src/services/`, `src/styles/`, `src/types/`, `src/utils/`
- `services/apiClient.js`, `services/useApiRequest.js` — Native Fetch wrapper (`VITE_API_BASE_URL`, `credentials: 'include'`) and React request hook with `AbortController` and stale-request protection.
- `styles/tokens.css`, `styles/base.css`, `styles/AdminFeature.module.css` — VIP CARS Design System v2.1 tokens, base accessibility rules, and shared feature module styles.
- `types/auth.js`, `types/permissions.js` — Centralised permission constants, `PERMISSION_MATRIX`, and default role maps.
- `utils/validation.js` — Shared HTML5/JavaScript validation helpers.
