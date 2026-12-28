# Application Architecture

## Overview

The VIP CARS Admin Panel is a client-rendered React 19 + JavaScript/JSX SPA structured around six active V1 domain feature modules (`dashboard`, `vehicles`, `enquiries` including Test Drive enquiries, `sell-exchange`, `testimonials`, `settings`) and a shared UI primitive layer (`src/components/ui/*`). `staff`, `reports`, and standalone `test-drives` are out of scope for V1 navigation.

## State Management

- **Server Data Fetching:** Native Fetch API via `src/services/apiClient.js` and `src/services/useApiRequest.js` (`useState`, `useEffect`, `useRef`, `useCallback`, `AbortController`, and stale-request protection).
- **Auth & Permissions State:** `AuthContext` holds the in-memory session state (`status`, `user`, `isBackendConnected`, `hasPermission`). When `VITE_API_BASE_URL` is unset, `status` is `'unconfigured'` and `user` is `null`.
- **Language State:** `LanguageContext` manages `'en' | 'ta'` in memory for the active session.
- **Form State:** Managed locally per form via controlled React state and native HTML5 + JavaScript validation (`src/utils/validation.js` and feature `schema.js` modules).
- **No `localStorage` Mock DB:** Neither `localStorage` nor `sessionStorage` is used to simulate persistence, auth tokens, or records.

## API Boundary (`src/services/apiClient.js`)

- Reads `VITE_API_BASE_URL` from environment variables.
- Sends requests with `credentials: 'include'` for HTTP-only cookie sessions.
- Supports `GET`, `POST`, `PATCH`, `PUT`, `DELETE`, `FormData`, `AbortController`, and HTTP `204`/`205` empty responses.
- Throws `ApiError` (`503`, `BACKEND_UNCONFIGURED`) if called while no backend URL is configured.

## Design System Architecture (`src/styles/tokens.css`)

All colours, radii, and font families are defined as `:root` CSS custom properties in `src/styles/tokens.css` with global accessibility resets in `src/styles/base.css`. Components and feature pages use scoped CSS Modules (`*.module.css`) referencing these design tokens.

## Permission Architecture

All permission keys and module mappings live in `src/types/permissions.js` (`PERMISSION_MATRIX`, `DEFAULT_STAFF_PERMISSIONS`, `MANAGER_DEFAULT_PERMISSIONS`) and `src/types/auth.js`. Frontend checks control UI visibility and confirmation prompts only; real authorisation (including Sell Request status transitions, rejection, soft deletion, and Add Vehicle handoff) must be enforced by backend RBAC middleware.

## Public-to-Admin Sell Request Integration

Customer submissions from the public Sell Your Car form are normalized by `normalizeSellRequestRecord` (`src/features/sell-exchange/utils/formatters.js`), reviewed in the Sell Requests Submission Queue (`/sell-exchange`, `/sell-requests`), and optionally handed off to `/vehicles/new?sellRequestId=...` where `AddVehiclePage` prefills compatible vehicle fields and guards against duplicate vehicle creation via `linkedVehicleId` / `Vehicle Added`.
