# VIP CARS Admin Panel — Stage 17: TanStack Query to Native Fetch API Report

## 1. Previous Data-Fetching Architecture & Inventory
- `@tanstack/react-query` (`QueryClient`, `QueryClientProvider`) was used exclusively in `src/app/App.jsx`. No `useQuery`, `useMutation`, or `invalidateQueries` calls existed in any feature module.
- `src/services/apiClient.js` already wrapped the browser's Native Fetch API.

## 2. Changes Implemented
- **`src/app/App.jsx`:** Removed `QueryClient` initialization and `QueryClientProvider` wrapper.
- **`src/services/apiClient.js`:** Added `createApiClient({ baseUrl, fetchImpl })` factory and `apiClient` methods (`get`, `post`, `patch`, `put`, `delete`), `FormData` header handling, `AbortController` `signal` forwarding, safe HTTP `204`/`205` and empty-body handling, network error normalization (`NETWORK_ERROR`, status `0`), and `BACKEND_UNCONFIGURED` (`503`) handling while preserving `credentials: 'include'`.
- **`src/services/useApiRequest.js`:** Added a reusable React hook (`useState`, `useEffect`, `useCallback`, `useRef`) supporting `AbortController` cleanup, stale-request protection, and explicit `'unconfigured' | 'idle' | 'loading' | 'success' | 'error'` states.

## 3. Authentication & Backend Boundary Preservation
- `AuthContext.jsx` continues to hold in-memory session state (`unconfigured` when `VITE_API_BASE_URL` is unset) with zero `localStorage`/`sessionStorage` token storage.
- All 9 admin modules continue displaying honest unavailable (`—`) and empty states until backend endpoints are connected.

## 4. Remaining References & Dependency Status
- **Remaining `@tanstack/react-query` / `QueryClient` / `useQuery` / `useMutation` references in `src/`:** `0`.
- **Dependency Status:** `@tanstack/react-query` remains in `package.json` per Stage 17 rules until the dependency cleanup stage.

## 5. Verification Results
- **Controlled `apiClient` Node Tests:** Passed (`BACKEND_UNCONFIGURED`, `GET` JSON + `credentials: 'include'`, HTTP `204` empty response, non-2xx JSON error, and `NETWORK_ERROR`).
- **Lint (`npm run lint` / `oxlint`):** Passed with `0` warnings and `0` errors across `107` files.
- **Production Build (`npm run build` / `vite build`):** Passed in `1.11s` (`2414` modules transformed; JS bundle reduced to `512.85 kB`).
- **Live Backend & Browser QA:** **NOT VERIFIED** (no live backend exists and Chrome remote debugging is unavailable).
- **Public Website:** Completely untouched.
