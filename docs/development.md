# Development Setup

Use Node.js 22 LTS and npm. From the repository root, run `npm install`, then `npm run dev`. Vite is available at `http://localhost:5173`; Express listens on port 3001. Vite proxies requests beginning `/api` to the API server.

Copy `.env.example` to `server/.env` to customize the server port. Do not commit real secrets. No database URL is needed until database integration is added.
