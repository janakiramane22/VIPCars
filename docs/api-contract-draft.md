# PROPOSED API CONTRACT — NOT IMPLEMENTED — SUBJECT TO BACKEND APPROVAL

> **Status:** Draft Proposal Only (Frontend-Only Phase — Day 12)  
> **Important:** None of these endpoints exist yet. All paths, payloads, and schemas are proposals subject to backend architecture review and explicit approval.

---

## 1. Proposed Endpoint Summary

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `GET` | `/api/vehicles` | List vehicles with optional filter/pagination params | Public |
| `GET` | `/api/vehicles/:id` | Retrieve single vehicle details by ID | Public |
| `POST` | `/api/enquiries/sell` | Submit a Sell or Exchange customer enquiry | Public |
| `POST` | `/api/enquiries/finance` | Submit a Finance Assistance enquiry | Public |
| `POST` | `/api/auth/login` | Authenticate an existing user/staff account | Public |
| `POST` | `/api/auth/register` | Register a new customer account (never Admin/Staff) | Public |
| `POST` | `/api/auth/forgot-password` | Request password recovery | Public |
| `POST` | `/api/auth/logout` | Terminate current authenticated session | Authenticated |
| `GET` | `/api/auth/me` | Retrieve current verified account summary | Authenticated |

---

## 2. Proposed Vehicle Data Structure

```json
{
  "id": "VIP-NEX-WHT-01",
  "brand": "Tata",
  "model": "Nexon",
  "variant": "Creative+ 1.2 Petrol",
  "year": 2024,
  "km": 18400,
  "fuel": "Petrol",
  "transmission": "Manual",
  "status": "Available",
  "priceLakhs": 9.45,
  "priceDisplay": "₹9.45 lakh",
  "ownership": "1st Owner (Verified)",
  "bodyType": "Compact SUV",
  "color": "Pristine White",
  "engine": "1199 cc Revotron",
  "rto": "TN 38 (Coimbatore)",
  "insurance": "Comprehensive · Valid",
  "location": "Gandhipuram, Coimbatore",
  "addedAt": "2026-11-28",
  "image": "/vip/cars/nexon.png",
  "gallery": [],
  "documentsVerified": [],
  "inspectionSummary": [],
  "historyStatus": "Available",
  "historyNotes": "",
  "isMechanicVerified": false
}
```

### Availability Status & Empty Handling
- Allowed public status values: `"Available"`, `"Reserved"`, `"Sold"`.
- Records with missing or unrecognized `status` must **never** be classified as `"Available"`.
- `GET /api/vehicles` should support pagination (`page`, `limit`, `total`, `items`) and return an empty `items: []` array (not an error) when no vehicles match filters.
- `GET /api/vehicles/:id` should return `404` (`NOT_FOUND`) when an ID does not exist.
- Internal mechanic notes, private seller phone numbers, and customer records must **never** be included in public vehicle responses.

---

## 3. Proposed Enquiry Endpoints

### `POST /api/enquiries/sell`
- **Request fields:** `intent` (`"Sell"` | `"Exchange"`), `brand`, `model`, `variant`, `year`, `km`, `fuel`, `transmission`, `condition`, `expectedPrice`, `selectedVehicleId` (Exchange only), `ownerName`, `phone`, `message`.
- **Response:** Confirmation status only after server persistence; never return a reference ID unless persisted.

### `POST /api/enquiries/finance`
- **Request fields:** `customerName`, `phone`, `selectedCarId` (optional), `vehiclePrice` (lakh, optional), `downPayment` (lakh, optional), `tenureMonths` (`24` | `36` | `48` | `60`), `interestRate` (illustrative), `message` (optional).
- **Privacy rule:** Optional `employmentType` and `incomeRange` must not be collected or transmitted without explicit user consent and backend privacy controls. Never collect Aadhaar, PAN, bank account numbers, or banking passwords.

---

## 4. Proposed Auth Endpoints & Security Rules

- **Login (`POST /api/auth/login`):** Accepts `identifier` (email or staff ID) and `password`.
- **Register (`POST /api/auth/register`):** Public registration must **never** automatically grant an `Admin` or `Staff` role.
- **Forgot Password (`POST /api/auth/forgot-password`):** Must return a generic non-enumerating response; never reveal whether an email/account exists.
- **Logout (`POST /api/auth/logout`) & Me (`GET /api/auth/me`):** Backend must independently enforce authentication and authorization on every protected endpoint; frontend `ProtectedRoute` is a UX guard only.

---

## 5. Proposed Error, Cancellation & Retry Conventions

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check your entered information.",
    "fieldErrors": {
      "phone": "Enter a valid 10-digit Indian mobile number."
    }
  }
}
```

- **Standard Error Codes:** `BACKEND_NOT_CONNECTED`, `INVALID_REQUEST`, `NETWORK_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `SERVER_ERROR`, `REQUEST_CANCELLED`, `UNKNOWN_ERROR`.
- **Cancellation:** All future `apiClient` calls accept an `AbortSignal` (`REQUEST_CANCELLED` when aborted).
- **Retries:** Automatic retries (when introduced later) must be limited to idempotent `GET` requests and never applied to `POST` enquiry or authentication submissions.
