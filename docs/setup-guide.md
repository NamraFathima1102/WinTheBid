# Setup Guide

Local setup for WinTheBid after application tooling is added. This scaffold only creates folders and docs. It does not install Node, Java, Maven, or MySQL, and it does not generate `package.json` or `pom.xml`.

## Prerequisites

| Tool | Target |
| --- | --- |
| Node.js | Current LTS, with npm |
| Java | 21 |
| Maven | 3.9+ |
| MySQL | 8.x |
| Git | Any current release |

Install those on the machine before the steps below. Keep frontend commands inside `frontend/` and backend commands inside `backend/`.

## 1. Database

1. Start MySQL 8.
2. Create a database and user, for example database `winthebid` and a dedicated app user.
3. Grant that user rights on `winthebid` only.
4. Store the JDBC URL, username, and password in environment variables or a gitignored `.env` consumed by Spring. Do not commit passwords.
5. When DDL exists, review it under `database/schema/` and apply it through Flyway in the backend rather than maintaining a second manual path.

Suggested local JDBC URL:

```text
jdbc:mysql://localhost:3306/winthebid?useSSL=false&serverTimezone=UTC&characterEncoding=utf8
```

## 2. Backend

Working directory: `backend/`

1. Initialize a Maven project with group `com.winthebid`, Java 21, and Spring Boot (Web, Data JPA, Validation, Security, Flyway, MySQL driver).
2. Put the application class in `com.winthebid` and keep the package folders already created (`config`, `controller`, `service`, `repository`, `entity`, `dto`, `security`, `exception`, `util`).
3. Set `spring.datasource.*` and `spring.flyway` from the environment.
4. Add the first migration under `src/main/resources/db/migration`.
5. Run the API (default port `8080`) and confirm `GET /api/health` once that endpoint exists.
6. Run tests from `src/test/java/com/winthebid`.

## 3. Frontend

Working directory: `frontend/`

1. Initialize Vite with the React template in this folder so `public/` and `src/` stay in place.
2. Add Tailwind CSS and point global styles at `src/styles/`.
3. Add a gitignored `.env` with the API origin, for example `VITE_API_BASE_URL=http://localhost:8080`.
4. Put HTTP calls in `src/services/` and pages in `src/pages/`.
5. Start the Vite dev server and load the app in a browser.

## 4. Order of startup

1. MySQL
2. Spring Boot (`backend/`)
3. Vite (`frontend/`)

Stop them in reverse order.

## 5. Repository hygiene

- `.gitignore` already excludes `node_modules/`, `dist/`, Maven `target/`, `*.jar`, `.env`, IDE folders, and OS junk.
- Commit schema and migration files. Do not commit build output or secrets.
- Read `docs/architecture.md` before adding features so auction rules stay on the server.

## Status

Steps 2 and 3 are instructions for the next initialization pass. Running them is intentionally out of scope for the folder scaffold.
