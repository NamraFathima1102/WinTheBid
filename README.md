# WinTheBid – Full-Stack Online Auction Platform

WinTheBid is a full-stack online auction platform built as a decoupled monorepo with a React single-page frontend and a Spring Boot REST + WebSocket backend backed by MySQL 8 and Flyway migrations.

## Key Features

- **Authentication & Role-Based Access:** Stateless JWT authentication with `USER` and `ADMIN` roles via Spring Security.
- **Concurrency-Safe Bidding:** Pessimistic row locking (`PESSIMISTIC_WRITE`) prevents race conditions when simultaneous bids arrive.
- **Automated Auction Lifecycle:** Scheduled transitions move auctions across `UPCOMING` -> `ACTIVE` -> `ENDED` and settle outcomes.
- **Bid Points & Notifications:** Users receive a `500` Bid Points signup bonus and `+5` points per accepted bid, alongside real-time auction updates and user notifications.
- **Media Uploads & Catalog Seeding:** Local/volume-backed image uploads (`/uploads/**`) and automatic Flyway schema + sample catalog seeding (`V1__init_schema.sql`, `V2__seed_data.sql`).
- **Interactive API Docs:** OpenAPI / Swagger UI available at `/swagger-ui.html`.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios |
| Backend | Java 21 LTS, Spring Boot 3.5, Spring Data JPA, Spring Security (JWT), WebSockets (STOMP/SockJS), Maven |
| Database | MySQL 8.0, Flyway |
| Containers | Docker, Docker Compose |

## Project Structure

```text
WinTheBid/
├── backend/                  Spring Boot API, Flyway migrations, JUnit 5 tests, Dockerfile
├── frontend/                 React + Vite SPA, Tailwind CSS, Vercel SPA rewrite config
├── database/                 Reference MySQL schema and seed notes
├── docs/                     Architecture, API, database, and setup documentation
└── docker-compose.yml        MySQL 8.0 + Spring Boot backend stack with healthchecks & volumes
```

## Demo Credentials

Seeded automatically by `backend/src/main/resources/db/migration/V2__seed_data.sql`:

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Buyer / Seller (`USER`) | `user@winthebid.com` | `User@123` | `500` starting Bid Points, sample seller account |
| Administrator (`ADMIN`) | `admin@winthebid.com` | `Admin@123` | Full admin moderation & platform statistics access |

## Quick Start with Docker (Backend + MySQL)

1. Ensure **Docker Desktop** is running.
2. From the repository root (`WinTheBid/`), build and start MySQL 8.0 and the Spring Boot API:

```bash
docker compose up --build
```

3. Verify services:
   - API base URL: `http://localhost:8080/api`
   - Public test endpoint: `http://localhost:8080/api/categories`
   - Swagger UI: `http://localhost:8080/swagger-ui.html`
4. Start the React frontend in a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

   - Frontend URL: `http://localhost:5173`

To stop the Docker stack:

```bash
docker compose down
```

Add `-v` (`docker compose down -v`) if you want to wipe the MySQL and upload volumes and re-run Flyway seeds from scratch.

## Local Development Setup (Without Docker)

### 1. MySQL 8 Database

Create a local database named `winthebid_db`:

```sql
CREATE DATABASE IF NOT EXISTS winthebid_db;
```

### 2. Backend (`backend/`)

Copy `backend/.env.example` or export environment variables matching your local MySQL credentials, then run:

```bash
cd backend
mvn spring-boot:run
```

Flyway will automatically apply `V1__init_schema.sql` and `V2__seed_data.sql` on startup.

### 3. Frontend (`frontend/`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Ensure `frontend/.env` contains:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

## Environment Variables

### Backend (`backend/src/main/resources/application.properties`)

| Variable | Default (Local Dev) | Description |
| --- | --- | --- |
| `PORT` | `8080` | HTTP server port (used by Railway/Render) |
| `SPRING_DATASOURCE_URL` (or `DB_URL`) | `jdbc:mysql://localhost:3306/winthebid_db?...` | JDBC MySQL connection string |
| `SPRING_DATASOURCE_USERNAME` (or `DB_USERNAME`) | `root` | Database username |
| `SPRING_DATASOURCE_PASSWORD` (or `DB_PASSWORD`) | `root` | Database password (override in production) |
| `JWT_SECRET` | Local dev Base64 key | 256-bit Base64-encoded HMAC secret (replace in production) |
| `JWT_EXPIRATION_MS` | `86400000` | JWT lifetime in milliseconds (`24h`) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated allowed frontend origins for HTTP & WebSocket |
| `UPLOAD_DIR` | `uploads` | Directory for uploaded auction images (`/app/uploads` in Docker) |

### Frontend (`frontend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080/api` | Public base URL of the Spring Boot `/api` endpoint |

## Testing

### Backend Unit Tests

```bash
cd backend
mvn test
```

Runs JUnit 5 + Mockito unit tests (including `BidServiceTest`) covering bid increment validation, seller self-bid prevention, ended-auction rejection, and Bid Points awards.

### Frontend Production Build Check

```bash
cd frontend
npm run build
```

## Cloud Deployment Summary

- **MySQL + Backend (Railway or Render):** Deploy the `backend/` directory using `backend/Dockerfile`, attach a managed MySQL 8 instance, and set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, and `UPLOAD_DIR`.
- **Frontend (Vercel):** Import the repository with root directory `frontend/`, set `VITE_API_BASE_URL` to your deployed backend `/api` URL, and deploy (`frontend/vercel.json` handles React Router client-side routes).
