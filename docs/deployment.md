# Vercel Deployment

The repository is configured as one Vercel project. Vercel runs the Express app as a function and serves the Vite build from `public/` through its CDN. The API and browser app share the `.vercel.app` origin, so Axios uses `/api` and the HTTP-only session cookie remains first-party.

## Vercel project settings

- Repository: `piyumal-sandaruwan/client-quote-portal`
- Root directory: repository root
- Framework preset: Express
- Build command: `npm run build:vercel`
- Output directory: leave unset; Vercel serves files from the generated root `public/` directory
- Production branch: `main`

`npm run build:vercel` runs the workspace build and copies `client/dist` into `public`. The root `index.ts` exports the Express application to Vercel. The app connects to MongoDB on demand and reuses the Mongoose connection in warm function instances. Rewrites send `/admin` and its nested routes to the SPA entry point.

## Environment variables

Set these in the Vercel project for Preview and Production. Never commit their values or paste them into chat.

| Variable | Value |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string for this deployment; preferably a separate production database |
| `JWT_SECRET` | Unique random secret with at least 32 characters |
| `ADMIN_SETUP_KEY` | Unique random setup key with at least 24 characters |
| `CLIENT_ORIGIN` | The production `.vercel.app` origin, for example `https://client-quote-portal.vercel.app` |
| `NODE_ENV` | `production` |

The frontend uses same-origin `/api`, so it does not need `VITE_API_BASE_URL`. Do not run the documented development test-admin seed against the production database. Create the production administrator with the one-time setup endpoint and `ADMIN_SETUP_KEY` after the deployment is configured.

## Preview check

After adding the secrets, redeploy a Preview build and verify `/api/health`, public quote submission, administrator setup/login, and protected lead management before using the Production deployment.
