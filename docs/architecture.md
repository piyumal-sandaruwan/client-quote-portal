# API and Backend Architecture

The client is a React + TypeScript single-page app styled with Tailwind CSS. React Router separates the public quote page, admin sign-in, protected inbox, and lead detail view. Axios sends requests to `/api` with credentials enabled so the browser can attach the HTTP-only session cookie; no auth token is stored in browser storage. React Hook Form and Zod handle client-side form validation, while the server validates every request independently.

The API is a TypeScript Express application. Routes connect controllers to services; Zod validates request bodies and query/path parameters, and Mongoose persists users, setup state, and leads in MongoDB. A centralized error handler produces `{ "error": { "code", "message" } }` responses.

Administrator endpoints require a signed JWT in an HTTP-only `session` cookie. Cookies use `SameSite=Lax`; `Secure` is enabled in production. The one-time first-admin setup endpoint requires the out-of-band `ADMIN_SETUP_KEY` and refuses setup after completion. Passwords are stored only as bcrypt hashes. API user responses explicitly return the account ID, email, and creation date.

Public lead submission accepts the required contact, project type, budget amount/currency, and description fields, then returns only the new ID, status, and creation time. Internal notes use a Mongoose `select: false` default and are selected only for protected admin lead management. The public API never serializes lead documents.

See [API Endpoints](api.md) for the route list and [Development Setup](development.md) for local configuration.
