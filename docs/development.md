# Development Setup

Use Node.js 20.19 or newer. Copy `server/.env.example` to `server/.env`, then provide a MongoDB Atlas URI, a JWT secret of at least 32 characters, and a one-time setup key of at least 24 characters. The client uses `/api` by default; copy `client/.env.example` to `client/.env` to set a different API base URL.

From the repository root run `npm install` and then `npm run dev`. Vite serves the client at `http://localhost:5173` (or the next available port); Express listens at `http://localhost:3001`. Vite proxies `/api` requests to Express.

The public quote form is at `/`. Admins sign in at `/admin/login`; after setup, authenticated users can manage leads at `/admin`. Admin sessions use an HTTP-only cookie and are not stored in browser storage.

For a local evaluation account, run `npm run seed:test-admin --workspace server` after setting up `server/.env`. Sign in with `challenge-admin@example.com` / `DevAdmin123!ChangeMe`. This account is for disposable local databases only; the seed command refuses to run with `NODE_ENV=production`. Use the one-time setup endpoint and a unique password for non-local environments. You can override the seed credentials with `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD` environment variables.

Run frontend tests with `npm run test:client` and backend tests with `npm run test:server`. The API tests mock database calls, so they do not require an Atlas connection. Run `npm run lint`, `npm run typecheck`, and `npm run build` for project-wide checks.
