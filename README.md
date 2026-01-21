# gym-fitness
Gym &amp; Fitness Center Management REST API built with Node.js (Express) and PostgreSQL (members, trainers, memberships, classes, schedules, enrollments).

## One-command run (recommended)

### Prereqs
- Docker Desktop / docker engine + docker compose

### Start everything
```bash
docker compose up --build
```

- API: `http://localhost:3000`
- Health check: `http://localhost:3000/health`
- Postgres: `localhost:5432` (use DBeaver)
  - DB: `gymdb`
  - User: `gymuser`
  - Password: `gympass`

Database schema + seed data are applied automatically from `db/init/` on first startup.

## Run without Docker (optional)
1. Create DB + run SQL in `sql/01_schema.sql` then `sql/02_seed.sql`.
2. Copy `.env.example` to `.env` and edit values.
3. Run:
```bash
npm install
npm run dev
```

## API endpoints (quick map)
- Members: `/api/members`
- Trainers: `/api/trainers`
- Membership plans: `/api/memberships`
- Member subscriptions: `/api/member-memberships`
- Classes: `/api/classes`
- Scheduled sessions: `/api/class-schedule`
- Enrollments: `/api/class-enrollments`
- Reports: `/api/reports/*`

Each LIST endpoint supports filtering + sorting + pagination:
- `?page=1&pageSize=10&sort=...&order=asc|desc`

Examples:
- `GET /api/members?gender=Female&search=gupta&sort=join_date&order=desc`
- `GET /api/class-schedule?date_from=2024-04-01&date_to=2024-04-04`

## Postman
Import the collection:
- `postman/Gym_Fitness_API.postman_collection.json`

## SQL
- Schema: `sql/01_schema.sql`
- Seed data: `sql/02_seed.sql`
- 15 example queries: `sql/03_queries.sql`

