# VIP CARS Frontend

VIP CARS is a pre-owned car dealership website and admin panel built with React, TypeScript, Vite, and CSS Modules.

| App | Folder | Local URL |
| --- | --- | --- |
| Customer website | `VIP-CARS/` | [localhost:5173](http://localhost:5173/) |
| Admin panel | `Admin/` | [localhost:5174/login](http://localhost:5174/login) |

On the website, browse cars, filter listings, view photo galleries, estimate monthly payments, and explore the Buy, Sell, and Finance forms. In the admin preview, explore the dashboard, inventory, enquiries, testimonials, and showroom settings using sample data.

## Prerequisites

- Node.js 22.22 or later with npm
- Docker Desktop or Docker Engine only for the optional container preview

## Local development

1. From the repository root, install dependencies for both apps.

   ```bash
   npm --prefix VIP-CARS ci
   npm --prefix Admin ci
   ```

2. To make the website's **Admin** button open the local login page, add these lines to `VIP-CARS/.env.development.local`.

   ```dotenv
   VITE_SHOW_ADMIN_SHORTCUT=true
   VITE_ADMIN_APP_URL=http://localhost:5174/login
   ```

3. Start the website in one terminal.

   ```bash
   npm --prefix VIP-CARS run dev
   ```

4. Open a second terminal at the repository root and start the admin panel.

   ```bash
   npm --prefix Admin run dev
   ```

Open [VIP CARS](http://localhost:5173/) and select **Admin**. In local preview mode, use the demo credentials shown on the login page. Changes to sample data reset when you reload the admin panel.

Stop each development server with `Ctrl+C`.

## Build and preview

Run the linter and create optimized builds from the repository root.

```bash
npm --prefix VIP-CARS run lint
npm --prefix Admin run lint
npm --prefix VIP-CARS run build
npm --prefix Admin run build
```

Vite writes the builds to `VIP-CARS/dist/` and `Admin/dist/`. To preview both builds, run each command in a separate terminal and open the URL printed by Vite.

```bash
npm --prefix VIP-CARS run preview -- --port 4173
npm --prefix Admin run preview -- --port 4174
```

Sample inventory and demo sign-in are development features. Use `npm run dev` inside the relevant app folder to try them.

## Docker

After building the customer website, run this optional PowerShell command from the repository root to serve its static files with Nginx.

```powershell
docker run --rm -p 127.0.0.1:8080:80 --mount "type=bind,source=$((Resolve-Path ./VIP-CARS/dist).Path),target=/usr/share/nginx/html,readonly" nginx:alpine
```

Open [localhost:8080](http://localhost:8080/). Stop the container with `Ctrl+C`.

## CI/CD notes

- Run `npm ci`, `npm run lint`, and `npm run build` in each app directory.
- Publish the two `dist/` directories separately. Configure the admin host to serve `index.html` for client-side routes such as `/login`.
- Keep local environment files out of Git. Vite embeds `VITE_*` values in the browser bundle, so use only public configuration.
