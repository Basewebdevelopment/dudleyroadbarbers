# Railway Deployment

This app can run as a single Railway web service. The Node backend serves the built React frontend from `dist` and exposes the API under `/api`.

## Commands

- Build command: `npm run build`
- Start command: `npm start`
- Healthcheck path: `/health`

## Required Variables

- `NODE_ENV=production`
- `STAFF_USERNAME`
- `STAFF_PASSWORD`
- `SESSION_SECRET`
- `CLIENT_ORIGIN`

Railway provides `PORT` automatically. The server listens on `0.0.0.0:$PORT` when Railway environment variables are present.

## Persistence

The current backend stores data in a JSON file. On Railway, use one of these before taking real bookings:

- Attach a Railway Volume and set `DATA_DIR` to the mounted path.
- Or replace the JSON store with Railway Postgres.

Postgres is the better long-term choice once this has real customers and staff.
