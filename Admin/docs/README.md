# VIP CARS — Admin Panel

Internal dealership administration interface for **VIP CARS** (Gandhipuram, Coimbatore, Tamil Nadu, India), built as a standalone React 19 + JavaScript/JSX application following VIP CARS Design System v2.1.

> **Current Status (Stage 20.15 — Frontend Handover Ready):** All six active V1 Admin modules (**Dashboard**, **Vehicle Inventory**, **Customer Enquiries**, **Sell Requests**, **Testimonials**, **Settings**) are wired to `apiClient` and `useApiRequest`. **Staff & Permissions**, **Reports & Analytics**, and standalone **Test Drives** are out of scope for V1. `VITE_API_BASE_URL` is currently unset; live backend integration and live browser QA remain **NOT VERIFIED**.

## Technology Stack

- **Framework:** React 19 + Vite 8
- **Language / Markup:** JavaScript + JSX
- **Styling:** CSS Modules (`*.module.css`) + CSS custom properties (`src/styles/tokens.css`, `src/styles/base.css`)
- **Routing:** React Router v8
- **Forms & Validation:** Native HTML5 + JavaScript (`src/utils/validation.js`)
- **HTTP Requests:** Native Fetch API (`src/services/apiClient.js`, `src/services/useApiRequest.js`)
- **Icons:** Lucide React
- **Fonts (Self-hosted):** `@fontsource/plus-jakarta-sans`, `@fontsource/noto-sans-tamil`, `@fontsource/ibm-plex-mono`
- **Linting:** ESLint Flat Config (`eslint.config.js`)
- **Package Manager:** npm

## Installation

```bash
npm install
```

## Environment Setup

Copy `.env.example` to `.env` when connecting a backend API:

```bash
VITE_API_BASE_URL=
```

Leaving `VITE_API_BASE_URL` empty keeps the app in honest unconnected-backend mode (no mock database or `localStorage` fallback).

## Development & Build Commands

```bash
# Start local development server
npm run dev

# Linter (ESLint Flat Config)
npm run lint

# Production build (vite build)
npm run build

# Preview production build
npm run preview
```

## Handover Documentation

Start with [DEVELOPER_HANDOVER.md](./DEVELOPER_HANDOVER.md) for the module overview and integration priorities. The application entry point is `src/main.jsx` (mounting `src/app/App.jsx` and `src/app/router.jsx`).

- [DEVELOPER_HANDOVER.md](./DEVELOPER_HANDOVER.md)
- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [BACKEND_INTEGRATION_REQUIREMENTS.md](./BACKEND_INTEGRATION_REQUIREMENTS.md)
- [PERMISSIONS_REFERENCE.md](./PERMISSIONS_REFERENCE.md)
- [QA_REPORT.md](./QA_REPORT.md)
- [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md)
- Historical migration reports: [archive/stage-reports/](./archive/stage-reports/)
