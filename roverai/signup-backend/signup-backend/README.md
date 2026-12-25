# Signup backend

Express API using MySQL, Sequelize migrations, bcrypt password hashing and optional Redis availability caching. The database unique indexes are the final concurrency control.

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- MySQL 8.0+ (InnoDB, `utf8mb4`)
- Redis 6+ (optional at runtime; availability checks fall back to MySQL)

## 1. Create database
Create an empty database using MySQL:
```sql
CREATE DATABASE signup_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```
The migration creates the `users` table and unique indexes. Ensure the configured DB user can create/alter tables.

## 2. Configure environment
```bash
cp .env.example .env
```
Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`. Configure Redis with `REDIS_HOST` / `REDIS_PORT` or `REDIS_URL`. `REDIS_TTL_SECONDS` defaults to 30. Never commit `.env`.

## 3. Install, migrate and run
```bash
npm install
npx sequelize-cli db:migrate
npm run dev
```
API listens on http://localhost:5000. `npm start` runs without nodemon. Roll back the last migration with `npx sequelize-cli db:migrate:undo`.

The server intentionally fails fast if MySQL is unavailable because the database is required for correct registration. Redis is optional: if it cannot connect or later fails, the service bypasses caching and queries MySQL. A production deployment should use a process supervisor / orchestrator for restart and health monitoring.

## API
All requests and responses use JSON.

### POST `/api/auth/check-username`
Request: `{ "username": "rohit123" }`

### POST `/api/auth/check-email`
Request: `{ "email": "rohit@example.com" }`

Availability response: `{ "success": true, "message": "Username is available", "data": { "available": true } }` (email endpoint follows the same shape). Invalid input returns 400 with field errors.

### POST `/api/auth/signup`
Request: `{ "username": "rohit123", "email": "rohit@example.com", "password": "Password@123", "confirmPassword": "Password@123" }`

Success: HTTP 201 with `{ "success": true, "message": "Registration successful", "data": { "id": "1", "username": "rohit123" } }`. Duplicate username/email returns HTTP 409 with field-specific `errors`. Passwords are bcrypt-hashed and never returned.

## Redis cache semantics
Keys use `username:availability:<normalized-username>` and `email:availability:<normalized-email>` with configurable TTL. Invalid inputs are rejected before cache access. Redis failures are logged and bypassed. Cache entries are invalidated after successful creation. A stale `available=true` value can still occur during a concurrent request or after a failed invalidation; this is safe because signup performs a database pre-check and the MySQL UNIQUE constraints atomically reject duplicates. Availability is advisory, not a reservation.

## Tests / verification
Run `npm test` for the included request-validation tests. Import `tests/Signup API.postman_collection.json` into Postman for the endpoint scenarios, including duplicates, concurrency, Redis fallback, and MySQL outage behavior. The concurrency and infrastructure-outage cases require the manual setup described in each collection request. For end-to-end checks, start MySQL and the API, then use these curl examples:
```bash
curl -i -X POST http://localhost:5000/api/auth/check-username -H 'Content-Type: application/json' -d '{"username":"rohit123"}'
curl -i -X POST http://localhost:5000/api/auth/check-email -H 'Content-Type: application/json' -d '{"email":"rohit@example.com"}'
curl -i -X POST http://localhost:5000/api/auth/signup -H 'Content-Type: application/json' -d '{"username":"rohit123","email":"rohit@example.com","password":"Password@123","confirmPassword":"Password@123"}'
```
For the race test, send two identical signup requests at nearly the same time (for example with two terminals). Exactly one should return 201; the other should return 409. Also verify Redis fallback by stopping Redis while the API remains running: availability checks should still return successfully via MySQL.

## Scalability notes
This starter is a single MySQL primary + one optional Redis instance and is not benchmarked or certified for 10 billion accounts. At larger scale, benchmark indexed lookups and write throughput; add observability, rate limiting, connection-pool sizing, replicas for suitable read workloads, and horizontal stateless API instances. A sharding design would require a stable routing strategy (e.g. deterministic hash partitioning), shard-aware unique-name enforcement, cross-shard uniqueness strategy, migrations and rebalancing. Username/email uniqueness across shards is especially important: hashing by user ID alone does not guarantee global uniqueness. Consider a dedicated identity/uniqueness directory or deterministic ownership of normalized identifiers before splitting writes across shards. Bloom filters may be used as a probabilistic pre-check at extreme scale, but must never replace authoritative database uniqueness checks.
