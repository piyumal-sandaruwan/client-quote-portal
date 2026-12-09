# Client Quote & Lead Management Portal

Full-stack internship challenge starter built as an npm-workspaces monorepo. The repository currently contains development scaffolding and an API health check only.

## Requirements

- Node.js 22 LTS (or newer compatible LTS) and npm
- MongoDB Atlas is planned, but no database connection is configured in this scaffold

## Setup

1. Copy `.env.example` to `server/.env` and set values if you want to override local defaults.
2. Install dependencies from the repository root: `npm install`.
3. Start both development servers: `npm run dev`.
4. Open the Vite client at `http://localhost:5173`. The API listens on `http://localhost:3001`.
5. Check API health at `http://localhost:3001/api/health` or through the Vite proxy at `http://localhost:5173/api/health`.

## Commands

- `npm run dev` — run client and server together
- `npm run dev:client` / `npm run dev:server` — run one workspace
- `npm run lint` — lint source and configuration files
- `npm run typecheck` — check TypeScript in both workspaces
- `npm run build` — build both workspaces
- `npm run format` / `npm run format:check` — format or check formatting

See [docs/README.md](docs/README.md) for architecture and setup notes.
