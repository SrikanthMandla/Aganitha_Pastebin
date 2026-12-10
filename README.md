# Pastebin Lite

Pastebin Lite is a Next.js application for creating text pastes and sharing
links that can expire by time or by the number of views.

## Run locally

Requirements: Node.js 20 or newer.

1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL` to a PostgreSQL or Neon PostgreSQL connection string.
3. Install and start:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Set `TEST_MODE=1` to enable deterministic expiry testing with the
`x-test-now-ms` request header.

## Persistence

The application uses Neon PostgreSQL through `@neondatabase/serverless`.
The `pastes` table is created automatically on the first application request,
so deployment does not require manual migrations or shell access.

## API routes

- `GET /api/healthz`
- `POST /api/pastes`
- `GET /api/pastes/:id`
- `GET /p/:id`

View counts are consumed atomically with PostgreSQL updates. TTL and view
constraints are checked together when a paste is retrieved.
