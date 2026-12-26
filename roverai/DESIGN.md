# Design Document: Scalable Signup System – 10 Billion Accounts

## 1. Project Overview

### Objective

Build a scalable user registration system that can efficiently check whether a username or email is already registered.

The system should:

- Check username availability in milliseconds.
- Check email availability in milliseconds.
- Prevent duplicate usernames and emails.
- Handle concurrent signup requests.
- Use Redis to cache frequently requested availability checks.
- Use MySQL unique indexes to guarantee uniqueness.
- Support future horizontal scaling and database sharding.

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| UI | Bootstrap 5 |
| API Communication | Fetch API |
| Backend | Node.js, Express.js |
| Database | MySQL |
| ORM | Sequelize |
| Migrations | Sequelize CLI |
| Cache | Redis |
| Password Security | bcrypt |
| Configuration | dotenv |

---

## 2. High-Level Architecture

```text
                   USER
                    |
                    v
          REACT FRONTEND (VITE)
                    |
          +---------+---------+
          |                   |
          v                   v
    Username Check       Signup Request
          |                   |
          +---------+---------+
                    |
                    v
             EXPRESS SERVER
                    |
              AUTH ROUTES
                    |
             AUTH CONTROLLER
                    |
              AUTH SERVICE
                    |
          +---------+---------+
          |                   |
          v                   v
       REDIS                MYSQL
       CACHE              DATABASE
          |                   |
          +---------+---------+
                    |
                    v
             API RESPONSE
                    |
                    v
              FRONTEND UI
```

---

## 3. Frontend Design

### 3.1 Architecture

Follow separation of concerns.

| File | Responsibility |
|---|---|
| Signup.jsx | Form state, validation, and event handling |
| SignupView.jsx | Signup UI |
| authActions.js | All backend API calls |
| Snackbar.jsx | Success and error notifications |
| Welcome.jsx | Welcome page logic |
| WelcomeView.jsx | Welcome page UI |

### 3.2 Signup Form

The form contains:

- Username
- Email
- Password
- Confirm Password
- Signup button

### 3.3 Username Availability Flow

1. User enters username.
2. User moves out of the username field.
3. Frontend validates the username.
4. If empty or invalid, do not call the API.
5. Otherwise, call `POST /api/auth/check-username`.
6. Backend checks Redis.
7. If cache misses, backend checks MySQL.
8. Backend returns availability.
9. Frontend displays the result below the input.

### 3.4 Email Availability Flow

Follow the same flow using:

`POST /api/auth/check-email`

### 3.5 Signup Flow

1. User fills all required fields.
2. Frontend validates the form.
3. Frontend calls `POST /api/auth/signup`.
4. Backend validates the request.
5. Backend hashes the password.
6. Backend attempts database insertion.
7. Database unique constraints prevent duplicates.
8. Frontend displays success or error.
9. On success, navigate to the Welcome page.

---

## 4. Backend Design

### 4.1 Layered Architecture

```text
REQUEST
   |
   v
ROUTE
   |
   v
VALIDATOR
   |
   v
CONTROLLER
   |
   v
SERVICE
   |
   v
DAO
   |
   v
DATABASE / REDIS
```

### 4.2 Responsibilities

**Route**
- Defines API endpoints.
- Connects middleware and controllers.

**Validator**
- Checks required fields.
- Validates username and email formats.
- Validates password requirements.

**Controller**
- Receives HTTP requests.
- Calls service methods.
- Returns HTTP responses.

**Service**
- Contains business logic.
- Coordinates Redis and database operations.
- Handles registration rules.

**DAO**
- Contains database queries.
- Uses Sequelize models.
- Handles database interactions.

---

## 5. API Design

### 5.1 Check Username

`POST /api/auth/check-username`

Request:

```json
{
  "username": "rohit123"
}
```

Response:

```json
{
  "success": true,
  "available": true,
  "message": "Username is available"
}
```

### 5.2 Check Email

`POST /api/auth/check-email`

Request:

```json
{
  "email": "rohit@example.com"
}
```

### 5.3 Signup

`POST /api/auth/signup`

Request:

```json
{
  "username": "rohit123",
  "email": "rohit@example.com",
  "password": "Password@123",
  "confirmPassword": "Password@123"
}
```

Success response:

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": "1",
    "username": "rohit123"
  }
}
```

Duplicate response:

```json
{
  "success": false,
  "message": "Username already exists",
  "errors": {
    "username": "This username is already taken"
  }
}
```

---

## 6. Database Design

### 6.1 Users Table

| Column | Data Type | Constraints |
|---|---|---|
| id | BIGINT | Primary Key, Auto Increment |
| username | VARCHAR(50) | NOT NULL, UNIQUE |
| email | VARCHAR(255) | NOT NULL, UNIQUE |
| password | VARCHAR(255) | NOT NULL |
| createdAt | DATETIME | NOT NULL |
| updatedAt | DATETIME | NOT NULL |

### 6.2 Indexing Strategy

Create unique indexes:

- `uq_users_username` on username.
- `uq_users_email` on email.

Purpose:

- Fast username lookup.
- Fast email lookup.
- Prevent duplicate records.
- Support concurrent registration safely.

All schema changes must be managed through Sequelize migrations.

---

## 7. Redis Caching Design

### 7.1 Cache Keys

```text
username:availability:rohit123
email:availability:rohit@example.com
```

### 7.2 Cache Strategy

- Check Redis before querying MySQL.
- On cache miss, query MySQL.
- Cache the result.
- Use configurable TTL of 30 seconds.
- Invalidate both relevant cache keys after successful registration.
- Fall back to MySQL when Redis is unavailable.

### 7.3 Cache Values

Example:

```json
{
  "available": true
}
```

Redis is an optimization layer, not the source of truth.

---

## 8. Concurrency Handling

### Problem

Two users may attempt to register the same username simultaneously.

Both availability checks might return available.

### Solution

Use database-level unique constraints.

```text
USER A                  USER B
  |                       |
  v                       v
CHECK USERNAME         CHECK USERNAME
  |                       |
  v                       v
AVAILABLE              AVAILABLE
  |                       |
  v                       v
SIGNUP                  SIGNUP
  |                       |
  v                       v
INSERT                  INSERT
  |                       |
  v                       v
SUCCESS                 DUPLICATE ERROR
                          HTTP 409
```

Only one user can successfully register the username.

The database is the final authority.

---

## 9. Security Design

- Hash passwords using bcrypt.
- Never store plain-text passwords.
- Validate all incoming requests.
- Keep credentials in environment variables.
- Use parameterized database operations through Sequelize.
- Apply appropriate CORS restrictions.
- Do not expose database errors to clients.
- Use HTTPS in production.
- Apply rate limiting to availability-check endpoints and signup.
- Avoid logging passwords or sensitive request data.

---

## 10. Scalability Strategy

The initial version uses one MySQL instance and one Redis instance.

Future improvements:

| Component | Scaling Approach |
|---|---|
| Frontend | CDN |
| Backend | Horizontal scaling |
| MySQL | Read replicas |
| MySQL | Database sharding |
| Redis | Redis Cluster |
| IDs | Distributed ID generation |
| Monitoring | Metrics and centralized logging |

The 10-billion-account target requires distributed infrastructure, capacity planning, and performance benchmarking. It is not guaranteed by the initial implementation.

---

## 11. Error Handling

| Scenario | HTTP Status |
|---|---|
| Successful availability check | 200 |
| Successful registration | 201 |
| Invalid input | 400 |
| Duplicate username/email | 409 |
| Rate limit exceeded | 429 |
| Internal server error | 500 |

Frontend handling:

- Field validation errors appear below inputs.
- Server errors appear in Snackbar.
- Network errors appear in Snackbar.
- Successful registration displays a success notification.

---

## 12. Environment Configuration

### Backend `.env`

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=signup_db
DB_USER=root
DB_PASSWORD=

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_BASE_URL=http://localhost:5000
```

Never commit actual credentials to Git.

---

## 13. Testing Strategy

Test the following scenarios:

1. Username availability.
2. Duplicate username.
3. Email availability.
4. Duplicate email.
5. Empty fields.
6. Invalid email.
7. Weak password.
8. Password mismatch.
9. Successful registration.
10. Concurrent registration attempts.
11. Redis unavailable.
12. MySQL unavailable.
13. Invalid API requests.

Also perform load testing to measure:

- API response time.
- Requests per second.
- Redis cache hit ratio.
- Database query latency.
- Concurrent signup behavior.

---

## 14. Execution Order

### Backend

1. Install dependencies.
2. Configure `.env`.
3. Start MySQL.
4. Start Redis.
5. Create the database.
6. Run Sequelize migrations.
7. Start Express server.

### Frontend

1. Install dependencies.
2. Configure `.env`.
3. Start React development server.
4. Open the signup page.
5. Test username availability.
6. Test email availability.
7. Register a new user.

---

## 15. Expected Deliverables

- Complete React frontend.
- Complete Node.js backend.
- Sequelize migrations.
- MySQL database integration.
- Redis caching integration.
- Centralized error handling.
- Fully integrated APIs.
- Environment configuration examples.
- README files.
- API testing collection.
- Separate frontend and backend ZIP files.

### Definition of Done

The project is considered complete when:

- Both applications start successfully.
- Frontend communicates with backend.
- MySQL migrations execute successfully.
- Redis caching works.
- Username and email availability checks work.
- Duplicate registration is prevented.
- Concurrent signup requests are handled safely.
- All errors are handled properly.
- No manual source-code modifications are required after extraction and configuration.