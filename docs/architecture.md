# Architecture

WinTheBid is a separated frontend and backend. The React client calls a Spring Boot API. MySQL 8 stores users, listings, bids, and auction state.

## Goals

- One place for auction rules: the backend.
- A stable HTTP contract between `frontend/` and `backend/`.
- Schema changes versioned with the API, not hand-edited in production.

## Context

```text
Browser
  └── frontend (React / Vite / Tailwind)
        └── HTTPS JSON
              └── backend (Spring Boot / Java 21)
                    └── JDBC
                          └── MySQL 8
```

## Modules

### Frontend (`frontend/`)

| Area | Role |
| --- | --- |
| `pages/` | Screens mapped to routes |
| `layouts/` | Shells shared by those screens |
| `components/` | Presentational and small interactive pieces |
| `services/` | HTTP calls to the API |
| `context/` | Auth and session state |
| `hooks/` | Reusable view logic |
| `styles/` | Tailwind entry and global CSS |
| `utils/` | Formatting and pure helpers |

### Backend (`backend/`)

| Package | Role |
| --- | --- |
| `controller` | HTTP mapping, status codes, request binding |
| `service` | Bid placement, auction lifecycle, authorization checks |
| `repository` | Persistence queries |
| `entity` | JPA model aligned with MySQL |
| `dto` | API payloads, separate from entities |
| `security` | Authentication and route protection |
| `exception` | Consistent error responses |
| `config` | Beans, CORS, datasource |
| `util` | Cross-cutting helpers |

### Data

- Design notes: `docs/database-design.md`
- Review DDL: `database/schema/`
- Applied migrations: `backend/src/main/resources/db/migration`

## Request path

1. The page calls a function in `frontend/src/services`.
2. The controller validates the DTO and delegates to a service.
3. The service enforces auction rules and uses repositories.
4. The controller returns a DTO. The client renders that response.

## Boundaries

- Frontend and backend do not import each other's source.
- Entities stay inside the backend. The client depends on DTOs documented in `docs/api-documentation.md`.
- Time-based close, reserve checks, and bid ordering are decided on the server using the database clock and stored state.

## Open decisions

- Real-time bid updates (polling versus WebSocket or SSE).
- Session mechanism (stateless JWT versus server session).
- Image storage for listing media.

Record the choice in this document when each decision is made.
