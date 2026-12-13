# Database Design

Logical model for WinTheBid on MySQL 8. Tables below are the planned set. Column-level DDL is not written yet; it will land in `database/schema/` and then in Flyway migrations.

## Engine and conventions

- MySQL 8, InnoDB, `utf8mb4`.
- Surrogate primary keys (`BIGINT`, generated).
- Timestamps stored in UTC (`created_at`, `updated_at`).
- Money stored as `DECIMAL`, never floating point.
- Foreign keys declared in the database, not only in JPA.

## Planned tables

### `users`

Accounts that can sell, bid, or both.

- Identity and contact fields
- Credential material (hash only)
- Status (active, suspended)
- Role or capability flags

### `auctions`

A single listing offered for bids.

- Seller (`users.id`)
- Title, description, category
- Start price, optional reserve price, bid increment
- Start time and end time
- Status (draft, scheduled, live, closed, cancelled)
- Current high bid snapshot for read performance, if used, must stay consistent with `bids`

### `bids`

Append-only bid history for an auction.

- Auction and bidder
- Amount and server timestamp
- Uniqueness and ordering rules so two bids cannot tie for "latest" without a defined winner
- Rejected bids are not inserted; validation failures return API errors

### `categories` (optional lookup)

Stable category list if categories are not a free-text field on `auctions`.

## Relationships

- One user, many auctions (as seller).
- One user, many bids (as bidder).
- One auction, many bids.
- A user must not be treated as the winning bidder of their own auction.

## Integrity rules

- A bid amount must be at least the current minimum (start price or high bid plus increment).
- Bids are accepted only while the auction is live and `end_time` is still in the future, evaluated on the server.
- Closing an auction selects the highest valid bid at or above reserve, if a reserve exists.
- Deletes of users or auctions are restricted or soft-deleted so bid history remains explainable.

## Indexing (initial)

- `auctions(status, end_time)` for live listings and close jobs.
- `auctions(seller_id)`.
- `bids(auction_id, amount, created_at)` for the winning bid query.
- `bids(bidder_id)`.
- Unique constraint on user email (or username), once those columns exist.

## Migration path

1. Draft DDL in `database/schema/`.
2. Copy approved statements into `backend/src/main/resources/db/migration` as versioned Flyway files.
3. Update this document when a table or rule changes.

## Status

No physical schema files yet. Names and rules above are the baseline for the first migration.
