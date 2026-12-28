# Permissions Reference

> **V1 Scope Note:** **Out of Scope for V1** — The dealership will initially be managed by one person. Staff accounts, role-based permissions and multi-user management may be introduced in a future version as the business expands. The permission definitions below are preserved as architectural contracts for future multi-user backend RBAC.

## Roles

1. **Manager (`manager`):**
   - Full administrative access across all modules (`MANAGER_DEFAULT_PERMISSIONS`).
   - Controls staff accounts and staff permission assignments.
   - Cannot be restricted by Staff accounts; Manager role cannot be granted via an editable frontend dropdown.
2. **Staff (`staff`):**
   - Granular per-action permissions (`DEFAULT_STAFF_PERMISSIONS`).
   - Vehicle deletion (`vehicles.delete`), Staff management (`staff.*`), Testimonial publishing/deletion (`testimonials.publish`, `testimonials.delete`), Report exports (`reports.export`), and Settings editing (`settings.manage`) are disabled by default.

## Centralised Permission Keys (`src/types/permissions.js` & `src/types/auth.js`)

| Module | Permission Keys | Default Staff State |
|---|---|---|
| Dashboard | `dashboard.view` | `true` |
| Vehicle Inventory | `vehicles.read`, `vehicles.create`, `vehicles.update`, `vehicles.delete`, `vehicles.availability` | `read: true`, others `false` |
| Customer Enquiries | `enquiries.view`, `enquiries.manage`, `enquiries.assign`, `enquiries.followup` | `view: true`, others `false` |
| Sell Requests | `exchange.view`, `exchange.manage`, `exchange.valuation`, `exchange.assign`, `exchange.delete` | `view: true`, others `false` |
| Test Drives *(Consolidated into Customer Enquiries for V1)* | `testdrives.view`, `testdrives.manage`, `testdrives.reschedule`, `testdrives.cancel`, `testdrives.assign` | `view: true`, others `false` *(Future standalone)* |
| Staff & Permissions *(Out of Scope for V1)* | `staff.view`, `staff.create`, `staff.edit`, `staff.manage` | All `false` *(Future)* |
| Reports *(Out of Scope for V1)* | `reports.view`, `reports.export` | All `false` *(Future)* |
| Testimonials | `testimonials.view`, `testimonials.create`, `testimonials.edit`, `testimonials.publish`, `testimonials.delete` | `view: true`, others `false` |
| Settings | `settings.view`, `settings.manage` | All `false` |

## Security Boundary

Frontend permission checks (`usePermission(...)`) only control UI visibility and confirmation prompts. Every protected API endpoint must independently authenticate the session and enforce RBAC on the server.
