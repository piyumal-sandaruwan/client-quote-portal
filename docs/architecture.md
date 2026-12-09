# Architecture

The repository uses npm workspaces to keep the React client and Express API in one project while retaining independent package dependencies. Vite serves the client during development and proxies `/api` requests to Express. The server owns API routing and runtime configuration. MongoDB Atlas and Mongoose are planned but intentionally not connected yet.

```text
Browser -> Vite (5173) -- /api proxy --> Express (3001)
```

The client is a React + TypeScript SPA styled with Tailwind CSS. The server is an Express + TypeScript API. The health route is a minimal process check; it does not assert database availability.
