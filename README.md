# Client Quote & Lead Management Portal

A professional full-stack portal for collecting quote requests and managing leads. The React client includes a public request flow and an administrator workspace; the Express API uses MongoDB, validation, and HTTP-only cookie authentication.

## Requirements and setup

- Node.js 20.19 or newer and npm
- MongoDB Atlas connection string configured in `server/.env`
- Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, and `ADMIN_SETUP_KEY`
- Copy `client/.env.example` to `client/.env` only if you need to change the API base URL
- Install from the repository root with `npm install`

Start client and server together with `npm run dev`. The client is at `http://localhost:5173` (Vite may choose 5174 if that port is in use); `/api` requests proxy to Express on port 3001.

For local evaluation, seed the documented test administrator with `npm run seed:test-admin --workspace server`, then sign in at `/admin/login`. Credentials: `challenge-admin@example.com` / `DevAdmin123!ChangeMe`. This account is only for a disposable development database; the seed command refuses to run with `NODE_ENV=production`. For other environments, create the first administrator once via `POST /api/auth/setup` using the `x-admin-setup-key` header.

## Commands

- `npm run dev` — start both workspaces
- `npm run dev:client` / `npm run dev:server` — start one workspace
- `npm run test:client` / `npm run test:server` — run workspace tests
- `npm run lint` — lint the repository
- `npm run typecheck` — typecheck both workspaces
- `npm run build` — build client and server

See `docs/` for architecture, endpoint contracts, and local setup.
