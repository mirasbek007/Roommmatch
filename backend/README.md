# Backend API

The NestJS server of RoommateMatch. It covers the first thin version of the core workflow: account, consent, answers, preferences, ranked candidates. The state of every requirement is in [docs/pa2/K-implementation-status.md](../docs/pa2/K-implementation-status.md).

Needs Node.js 22 or newer, PostgreSQL 16 and the running [ML Service](../ml-service/README.md).

## Start

Create the databases once. If PostgreSQL is not installed, Docker can run it: `docker run -d --name roommatematch-db -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:16`.

```
psql -h localhost -U postgres -c "CREATE ROLE roommate LOGIN CREATEDB PASSWORD 'roommate'" -c "CREATE DATABASE roommatematch OWNER roommate" -c "CREATE DATABASE roommatematch_test OWNER roommate"
```

Then, with the ML Service running on port 8000:

```
cd backend
npm ci
cp .env.example .env            # Windows: copy .env.example .env
npm run build
npm run db:deploy
npm run seed                    # 20 invented students for a demonstration
npm start
```

The password above is for a local computer only.

## Test

The tests delete all rows, so they accept only a database whose name ends with `_test`.

```
export DATABASE_URL=postgresql://roommate:roommate@localhost:5432/roommatematch_test
npm run build && npm run db:deploy && npm test
```

In Windows PowerShell, write `$env:DATABASE_URL="..."` instead of `export`, and run the three npm commands one by one. Expected: `pass 21`, in about 40 seconds. The slowest part is bcrypt, which is slow on purpose.

## Endpoints

| Endpoint | Purpose | Requirement |
|---|---|---|
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` | Account and session | FR-01, FR-02 |
| `POST /me/consent` | Records the consent. Without it nothing else is saved | FR-13 |
| `GET`, `PUT /me/profile` | Name and university | FR-03 |
| `GET`, `PUT /me/answers` | Questionnaire | FR-04, FR-12 |
| `GET`, `PUT /me/preferences` | Budget, city, smoking | FR-05 |
| `GET /recommendations` | Eligible candidates, best first, with explanations | FR-06 to FR-09, FR-14 |

`npm audit` reports advisories for packages used by the `prisma` command line tool (`effect`, `mysql2`). They are development packages and the running server does not load them.
