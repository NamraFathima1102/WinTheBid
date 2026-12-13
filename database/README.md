# Database

Reference material for the WinTheBid MySQL 8 database. Runtime schema changes are applied by the backend (Flyway). This folder holds the human-readable design and any standalone DDL used for review.

## Contents

| Path | Purpose |
| --- | --- |
| `schema/` | Reference DDL, seed sketches, and review scripts |
| `README.md` | How this folder relates to the API |

## Responsibilities

- **Source of truth at runtime:** `backend/src/main/resources/db/migration`
- **Design discussion:** `docs/database-design.md` and files in `schema/`
- **Engine:** MySQL 8, `utf8mb4`, InnoDB

## Outline

1. Create the local database and a least-privilege application user.
2. Keep credentials in environment variables consumed by Spring Boot.
3. Promote reviewed DDL from `schema/` into numbered Flyway migrations.
4. Do not edit a migration after it has been applied in a shared environment; add a new version instead.

## Status

Schema files are not written yet. See `docs/database-design.md` for the planned tables.
