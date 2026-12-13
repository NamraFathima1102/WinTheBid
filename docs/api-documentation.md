# API Documentation

HTTP contract between the WinTheBid React client and the Spring Boot API. Endpoints below are the planned surface. Paths, payloads, and status codes will be filled in when controllers exist.

Base URL (local, provisional): `http://localhost:8080`

The frontend must call this API through `frontend/src/services`. It must not talk to MySQL directly.

## Conventions

- JSON request and response bodies.
- Resource names in plural form.
- Times in ISO-8601 UTC.
- Money as decimal strings or numbers documented per field (no binary floats in persistence).
- Errors use one JSON shape from `com.winthebid.exception`:

```json
{
  "timestamp": "2026-01-01T00:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Bid is below the minimum increment.",
  "path": "/api/auctions/1/bids"
}
```

- Authentication is required except for public reads called out below. The mechanism (JWT or session) is still an open architecture decision.

## Planned resources

### Auth

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Start a session or issue a token |
| POST | `/api/auth/logout` | User | End the session |
| GET | `/api/auth/me` | User | Current user profile |

### Auctions

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/auctions` | Public | List auctions (filter by status, category) |
| GET | `/api/auctions/{id}` | Public | Auction detail and current high bid |
| POST | `/api/auctions` | Seller | Create a listing |
| PATCH | `/api/auctions/{id}` | Seller | Update a draft or allowed live fields |
| POST | `/api/auctions/{id}/publish` | Seller | Move a draft to scheduled or live |
| POST | `/api/auctions/{id}/cancel` | Seller | Cancel when rules allow |

### Bids

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/auctions/{id}/bids` | Public | Bid history for an auction |
| POST | `/api/auctions/{id}/bids` | User | Place a bid |
| GET | `/api/me/bids` | User | Bids placed by the current user |

### Health

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Process up, database reachable |

## Bid placement (behavior)

`POST /api/auctions/{id}/bids` succeeds only when:

- The caller is authenticated and is not the seller.
- The auction is live.
- The amount meets the current minimum.
- The auction has not passed `end_time`.

On success, the response includes the accepted bid and the new high-bid summary. On failure, the error `message` states the rule that rejected the bid. The client displays that message and refreshes the auction.

## Versioning

No URL version prefix until a breaking change ships. Document breaking changes in this file and in the root `README.md`.

## Status

Controllers are not implemented. Treat the table as the backlog for `com.winthebid.controller`, not as a live API.
