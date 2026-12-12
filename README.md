# Digital Warranty Vault

A full-stack product and warranty manager built with React, Vite, Express, MongoDB, and Mongoose. Each account can manage its own products, receipts, coverage dates, and upcoming expiry reminders.

## What is included

- Account registration, login, bcrypt password hashing, and 7-day JWT sessions
- Private dashboard and product collection with CRUD, search, filters, and expiry sorting
- Warranty expiry calculated on the server from the warranty start date and duration
- Active, expiring-within-30-days, and expired statuses
- Upcoming reminders and optional receipt upload to Cloudinary
- Responsive landing, authentication, dashboard, product, reminder, and profile pages
- API input validation, authentication middleware, rate limiting, and HTTP error responses

## Requirements

- Node.js 20.19+ or 22.12+ (Node.js 24 is also supported)
- npm
- A MongoDB Atlas account and database
- A Cloudinary account to enable receipt uploads
- VS Code (optional, for editing)

In PowerShell, check the installed versions with:

```powershell
node --version
npm.cmd --version
```

If `node` is not recognized, install the current Node.js LTS release from [nodejs.org](https://nodejs.org/), then close and reopen PowerShell. On this Windows setup PowerShell blocks the `npm` script shim, so use `npm.cmd` as shown below; no execution-policy changes are needed.

## Open the project

Open the `digital-warranty-vault` folder (the folder containing this README) in VS Code. From that folder, run:

```powershell
code .
```

## Configure MongoDB Atlas

1. In MongoDB Atlas, create a free cluster and a database user with a strong password.
2. Under **Network Access**, allow your current IP address for local development. Avoid leaving broad access enabled in a production deployment.
3. Choose **Connect → Drivers**, copy the Node.js connection string, replace the username/password placeholders, and add a database name, for example `digital_warranty_vault`.
4. In PowerShell, generate a strong JWT secret with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. If `backend/.env` does not exist, copy `backend/.env.example` to `backend/.env`; otherwise, edit the existing file. Replace the `MONGODB_URI` placeholder with your connection string and set `JWT_SECRET` to the generated value. The backend cannot connect until these real values are set. Never commit `.env`.

The database and collections are created automatically when the server connects and the first records are written.

## Configure Cloudinary (receipt uploads)

Create a Cloudinary account and copy the cloud name, API key, and API secret from its dashboard into `backend/.env`. Receipt upload is optional; the application works without these settings, but selecting a receipt file requires them. Supported files are JPG, PNG, WEBP, and PDF, up to 8 MB.

## Install and run locally

Open two VS Code terminals. Commands below are PowerShell-friendly and run from the project root.

### Terminal 1 — backend API

```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Edit .env and add your MongoDB Atlas URI and a private JWT_SECRET.
npm.cmd install
npm.cmd run dev
```

`npm.cmd install` installs the API dependencies; `npm.cmd run dev` starts Express on port 5000 and restarts it when backend files change. Keep this terminal running. Verify `http://localhost:5000/api/health` returns `{"status":"ok"}`.

### Terminal 2 — React frontend

```powershell
cd frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd install
npm.cmd run dev
```

`npm.cmd run dev` starts Vite. Open the local URL it prints (normally `http://localhost:5173`). The frontend sends API requests to `http://localhost:5000/api` by default; change `VITE_API_URL` in `frontend/.env` only if the API runs elsewhere.

## Using the application

1. Create an account on the Register page, then sign in.
2. Choose **Add a product** and enter its product, purchase, and warranty details. Expiry is derived from warranty start date plus duration in months.
3. Optionally attach a receipt after configuring Cloudinary.
4. Browse, search by product or brand, filter by category/status, and sort by expiry in **My products**.
5. View a product to update or delete it. Upcoming expiry dates appear on the dashboard and Reminders page.
6. Update your name or email under **Profile**. Use Sign out in the sidebar to end the local session.

The account has no demo data; product records are saved to MongoDB under the signed-in user.

## API overview

All product routes require `Authorization: Bearer <JWT>`. User-scoped database filters prevent accounts from viewing or changing another user's products.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/profile` | Read current profile |
| PATCH | `/api/auth/profile` | Update name/email |
| GET | `/api/products` | List/search/filter/sort own products |
| POST | `/api/products` | Create product |
| GET | `/api/products/:id` | Read own product |
| PUT | `/api/products/:id` | Update own product |
| DELETE | `/api/products/:id` | Delete own product |
| GET | `/api/products/reminders` | Own warranties expiring within 30 days |
| GET | `/api/health` | Health check |

Product list query parameters: `search`, `category`, `status` (`active`, `expiring`, or `expired`), and `sort` (`soonest` or `latest`).

## Checks

From `frontend`, run:

```powershell
npm.cmd run lint
npm.cmd run build
```

For an API smoke check, start the backend and visit `http://localhost:5000/api/health`. Full account/product tests require a reachable Atlas database; receipt upload tests also require Cloudinary credentials.

## Deployment

### MongoDB Atlas

Use the production database/user, a strong unique password, and a restricted network policy appropriate to your hosting provider. If your provider uses changing egress IP addresses, follow its documented Atlas connectivity guidance rather than publishing database credentials.

### Backend on Render

1. Create a **Web Service** from the project repository.
2. Set **Root Directory** to `backend`, **Build Command** to `npm install`, and **Start Command** to `npm start`.
3. Add environment variables in Render: `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (the deployed frontend origin), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Render supplies `PORT`.
4. Deploy and check `<render-service-url>/api/health`.

### Frontend on Vercel

1. Import the same repository into Vercel and set **Root Directory** to `frontend`.
2. Use build command `npm run build` and output directory `dist`.
3. Set `VITE_API_URL` to `https://<render-service-url>/api` and deploy.
4. Update Render's `FRONTEND_URL` to the final Vercel origin and redeploy the backend if needed.
5. Confirm direct page refreshes and the login/product flows work on the deployed URLs.

Keep all backend secrets in the Render environment settings. Only the API base URL belongs in the Vite frontend environment; never put MongoDB, JWT, or Cloudinary secrets in `VITE_*` variables.

## Project structure

```text
digital-warranty-vault/
  frontend/
    src/
      assets/
      components/
      context/
      pages/
      services/
      App.jsx
      index.css
      main.jsx
    .env.example
    package.json
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    uploads/
    .env.example
    server.js
    package.json
  .gitignore
  README.md
```
