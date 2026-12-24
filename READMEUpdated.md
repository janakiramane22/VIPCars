# VIP Cars

## Prerequisites

- Node.js 22.12 or later with npm
- Docker Desktop or Docker Engine (for the container workflow)

## Local development

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

   Set the `VITE_*` values in `.env` as needed. The app defaults to static data.
   `VITE_API_BASE_URL` is available for configuration, but API transport is not
   enabled yet. Vite embeds all `VITE_*` values in the browser bundle, so do not
   put secrets in them.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (normally <http://localhost:5173/>).
   Stop the server with `Ctrl+C`.

## Build and preview

Create an optimized production build:

```bash
npm run build
```

Serve that build locally for a production-like check:

```bash
npm run preview
```

Run the linter with:

```bash
npm run lint
```

## Docker

Build the production image from the project root:

```bash
docker build -t vip-cars-frontend .
```

To configure the frontend at build time, provide Docker build arguments. These
values are public client-side configuration, not secrets:

```bash
docker build -t vip-cars-frontend `
  --build-arg VITE_APP_NAME="VIP CARS" `
  --build-arg VITE_APP_ENV=production `
  --build-arg VITE_API_BASE_URL=https://api.example.com `
  --build-arg VITE_DATA_SOURCE=static `
  .
```

PowerShell uses the backtick for line continuation; on other shells, put the
command on one line or use that shell's continuation syntax. Build arguments
are compiled into the app, so changing them requires rebuilding the image.

Run the container on port 8080:

```bash
docker run --rm --name vip-cars-frontend -p 8080:80 vip-cars-frontend
```

Open <http://localhost:8080/>. Stop the container with `Ctrl+C`. The image
serves the built static frontend with Nginx and supports client-side route
fallbacks.

## CI/CD notes

- Install dependencies with `npm ci`, then run `npm run lint` and `npm run build`.
- Build and publish the Docker image using a tag derived from the CI commit or
  release version.
- Supply only non-secret `VITE_*` configuration as Docker build arguments.
- The current frontend uses static data; configure any backend integration
  separately when API transport is implemented.
