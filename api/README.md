# Student Event App — Local API

Node/Express API on `http://localhost:3000`. It is the only thing that talks to Supabase (with the
**service role key**); the React client calls this API with `fetch` and never talks to Supabase directly.

Routes are documented in [`openapi.yaml`](./openapi.yaml) (OpenAPI 3.0). All routes are under `/api`.

## Prerequisites

- Node.js 18+ (tested with Node 20)
- A Supabase project with the scripts in [`../db`](../db) applied, in this order:
  1. `db/01_schema.sql` — tables, keys and constraints
  2. `db/02_seed.sql` — 3–5 rows per table of fake data
  3. *(optional)* `db/03_policies.sql` — turns on RLS so the anon key can't read the tables; the API still works because the service role key bypasses RLS

  Paste each file into **Supabase → SQL Editor → Run**, or use `psql "$DATABASE_URL" -f db/01_schema.sql` etc.

## Environment variables

Copy `.env.example` (repo root) to `.env` in the repo root or in `api/`. **Never commit `.env`.**

| Variable | Required | Description |
|---|---|---|
| `SUPABASE_URL` | yes | Supabase → Project Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Supabase → Project Settings → API → `service_role` key (server only) |
| `SUPABASE_ANON_KEY` | no | Stored for completeness; the API and client do not use it |
| `PORT` | no | API port, default `3000` |
| `HOST` | no | Interface to bind, default `127.0.0.1` (local only) |
| `CORS_ORIGIN` | no | Allowed browser origin(s), comma-separated, default `http://localhost:5173` |

## Run

```bash
cd api
npm install
npm start          # or: npm run dev (restarts on file changes)
# → Student Event App API listening on http://localhost:3000
curl http://localhost:3000/api/health
# {"status":"ok","database":"connected"}
```

## Smoke test

From the repo root, with the API running:

```bash
BASE_URL=http://localhost:3000/api ./tests/smoke.sh
```

It calls 10 read routes, save / duplicate-save / unsave / RSVP / cancel-RSVP writes, and 4 invalid requests (expects 4xx).
Writes use an event the test user hasn't touched and are undone, so seed data is unchanged. It prints PASS/FAIL per check and exits non-zero if any check fails.
Optional env vars: `TEST_USER_ID` (default: seed user Maya Thompson), `API_TOKEN` (sent as a bearer token if set).

## Routes

| Method | Path | Purpose | Site-map page |
|---|---|---|---|
| GET | `/api/health` | API + database check | — |
| GET | `/api/categories` | Category list | Filter Events, Select Interests |
| GET | `/api/events` | Upcoming events; `category_id`, `q`, `from`, `to`, `lat`/`lng`/`radius_miles` | Discover, Browse Events, Filter Events, Browse Map |
| POST | `/api/events` | Create / post an event | Create Event, Post Event |
| GET | `/api/events/:eventId` | Event details with RSVP counts | View Event Details, Share Event |
| PUT | `/api/events/:eventId` | Edit event (creator only, else 403) | Edit Event |
| GET | `/api/events/:eventId/calendar.ics` | iCalendar file | Add Event to Calendar |
| GET | `/api/organizations` | List / search organizations | Find Clubs / Organizations |
| GET | `/api/organizations/:orgId` | Organization + upcoming events | Organization profile |
| GET | `/api/users` | Profiles for the demo "continue as" list | Welcome |
| POST | `/api/users` | Create profile (409 on duplicate email) | Create Profile |
| GET / PUT | `/api/users/:userId` | Get / edit profile | Profile, Edit Profile |
| PUT | `/api/users/:userId/interests` | Replace interests | Select Interests |
| GET | `/api/users/:userId/events` | Events the user created | Manage Events |
| GET / POST | `/api/users/:userId/saved-events` | List / save (409 if already saved) | View Saved Events, Save / Bookmark Event |
| DELETE | `/api/users/:userId/saved-events/:eventId` | Remove from saved | View Saved Events |
| GET | `/api/users/:userId/rsvps` | List RSVPs | My Events, Join / RSVP |
| PUT / DELETE | `/api/users/:userId/rsvps/:eventId` | Set / cancel RSVP | Join / RSVP to Event |
| GET | `/api/users/:userId/notifications?type=` | Notifications, optionally one type | Notification Center, Event Reminder, Saved Event Reminders, Nearby Event Alerts |
| PATCH | `/api/notifications/:notificationId` | Mark read / unread | Notification Center |

Errors are JSON `{ "error": "...", "details": "..." }`: **400** invalid input (bad UUID, missing field,
end before start, bad enum), **403** not the event creator, **404** unknown record, **409** duplicate
(email, saved event). Database constraint errors are mapped to these codes, not 500.

## Notes

- Prototype 2 has no login; the acting user is passed in the URL or as `user_id`. Supabase Auth comes later.
- Uses `ws` for the Supabase client so it starts on Node 18/20.
