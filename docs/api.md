# API Endpoints

Success responses use a top-level `data` field. Errors use `{ "error": { "code": "...", "message": "...", "details"?: {} } }`.

| Method | Path                          | Access        | Purpose                                                         |
| ------ | ----------------------------- | ------------- | --------------------------------------------------------------- |
| GET    | `/api/health`                 | Public        | API process health                                              |
| POST   | `/api/auth/setup`             | Setup key     | Create the first administrator (one time)                       |
| POST   | `/api/auth/login`             | Public        | Authenticate administrator and set the HTTP-only session cookie |
| POST   | `/api/auth/logout`            | Public        | Clear the session cookie                                        |
| GET    | `/api/auth/me`                | Administrator | Return current administrator                                    |
| POST   | `/api/leads`                  | Public        | Submit a lead                                                   |
| GET    | `/api/admin/leads`            | Administrator | List, search, filter, and paginate leads                        |
| GET    | `/api/admin/leads/:id`        | Administrator | Get one lead, including internal notes                          |
| PATCH  | `/api/admin/leads/:id/status` | Administrator | Update lead status                                              |
| PATCH  | `/api/admin/leads/:id/notes`  | Administrator | Update internal notes                                           |

Lead list query parameters: `search` (matches client name or email), `status` (`new`, `in_review`, `quoted`, `closed`), `projectType` (`Business Website`, `E-Commerce`, `Portfolio`, `Custom Web App`), `createdFrom`, `createdTo` (ISO dates), `page`, and `limit` (maximum 100). Public lead fields: `name`, `email`, optional `phone`, `projectType`, `estimatedBudget` (`{ amount, currency }`, currency `LKR` or `USD`), and `projectDescription`.

The React client posts from the public quote page. The admin dashboard searches by name/email and filters by status/project type. It uses Axios with `withCredentials: true`; the browser's HTTP-only cookie authenticates protected calls.
