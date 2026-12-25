# JobTrackr

**A full-stack job application tracker with a Kanban board.** Each user signs up, logs in with a JWT, and moves their applications through Wishlist → Applied → Interview → Offer → Rejected.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-brightgreen)
![Spring Security](https://img.shields.io/badge/Spring%20Security-JWT-green)
![MySQL](https://img.shields.io/badge/MySQL-8-blue)
![Angular](https://img.shields.io/badge/Angular-18-red)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)
[![CI](https://github.com/likith-panakanti/Job-Tracker-Application/actions/workflows/ci.yml/badge.svg)](https://github.com/likith-panakanti/Job-Tracker-Application/actions/workflows/ci.yml)

<!-- Add a screenshot: save it as docs/screenshot.png and uncomment the next line -->
<!-- ![JobTrackr board](docs/screenshot.png) -->

**Live demo:** _coming soon (see [DEPLOY.md](DEPLOY.md))_ · **API docs:** `/swagger-ui.html` · **Demo login:** `demo@jobtrackr.dev` / `demo1234`

## Features

- **JWT authentication** with Spring Security: register, log in, stateless `Authorization: Bearer` tokens, BCrypt-hashed passwords
- **Per-user data isolation**: every query is scoped to the logged-in user; another user's card returns 404, so ids can't be probed
- **REST API** for full CRUD, status moves (`PATCH`) and per-status statistics
- **Validation and clean errors**: field errors come back as `{ "errors": { "field": "message" } }` with HTTP 400
- **MySQL** in Docker (profile `mysql`), **H2** in memory for zero-setup local runs and tests
- **Swagger / OpenAPI** docs generated from the code
- **Integration tests** with MockMvc (auth, validation, 401s, user isolation) run on every push by **GitHub Actions**
- **Docker Compose**: one command starts MySQL, the API and the Angular app behind nginx
- **Angular 18** frontend: standalone components, signals, new control flow, HTTP interceptor for the token

## Design decisions

- **Owner-scoped queries everywhere:** the user id comes from the JWT, never from the request body, so one user cannot read or move another user's cards.
- **Status move is a `PATCH`, not a full update:** dragging a card on the Kanban board changes only the status field.
- **H2 for zero-setup runs, MySQL profile for Docker:** the same code runs locally with no database install and with MySQL in Compose.
- **Validation errors are field-shaped:** the Angular form can show each error next to its input.

## Known limitations

- No live demo deployed yet (see [DEPLOY.md](DEPLOY.md)); run it with Docker Compose below.
- No email verification or password reset yet.
- Single-board view only; no search across boards or file attachments yet.

## Tech stack

| Layer | Tech |
| --- | --- |
| Backend | Java 21, Spring Boot 3.3, Spring Web, Spring Data JPA (Hibernate), Spring Security, JJWT, Bean Validation |
| Database | MySQL 8 (Docker / production), H2 (dev and tests) |
| Frontend | Angular 18, TypeScript, RxJS |
| DevOps | Docker, Docker Compose, nginx, GitHub Actions |
| Docs and tests | springdoc-openapi (Swagger UI), JUnit 5, MockMvc |

## Architecture

```
Angular (nginx) ──/api──▶ Spring Boot API ──JPA──▶ MySQL
                           │
                           ├─ JwtAuthFilter   checks the Bearer token on each request
                           ├─ AuthController  /api/auth/register, /api/auth/login
                           └─ JobApplicationController  /api/applications (owner-scoped)
```

```
backend/src/main/java/com/jobtrackr/
  auth/         register and login endpoints
  security/     SecurityConfig, JwtService, JwtAuthFilter, CurrentUser
  model/        AppUser, JobApplication, Status
  repository/   Spring Data JPA repositories (all queries filtered by owner)
  controller/   REST endpoints
  config/       global validation error handler
frontend/src/app/  board UI, login screen, auth service and interceptor
```

## Run it

### Option 1: Docker (recommended, uses MySQL)

You need Docker Desktop.

```bash
docker compose up --build
```

| What | URL |
| --- | --- |
| App | http://localhost:4200 |
| API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |

### Option 2: Without Docker (H2 in memory)

You need JDK 21, Maven, and Node 20+.

```bash
# Terminal 1: backend on http://localhost:8080
cd backend
mvn spring-boot:run

# Terminal 2: frontend on http://localhost:4200
cd frontend
npm install
npm start
```

To use your own MySQL instead of H2:

```bash
cd backend
SPRING_PROFILES_ACTIVE=mysql DB_USERNAME=root DB_PASSWORD=yourpassword mvn spring-boot:run
```

### Run the tests

```bash
cd backend
mvn test
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | _(none, H2)_ | Set to `mysql` to use MySQL |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | local MySQL | Database connection (mysql profile) |
| `JWT_SECRET` | dev-only value | **Set a long random value in production** (32+ characters) |
| `JWT_EXPIRATION_MINUTES` | `1440` | Token lifetime |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | Frontend URL(s), comma separated |
| `DEMO_ENABLED` | `true` | Creates the demo account with sample cards |
| `PORT` | `8080` | Server port (set automatically by most hosts) |

## API

All `/api/applications` endpoints need `Authorization: Bearer <token>`. Full interactive docs are at `/swagger-ui.html`.

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account, returns a JWT |
| POST | `/api/auth/login` | Log in, returns a JWT |
| GET | `/api/applications?status=APPLIED` | List your applications, optionally by status |
| GET | `/api/applications/stats` | Count per status |
| GET | `/api/applications/{id}` | One application |
| POST | `/api/applications` | Create (company and role required) |
| PUT | `/api/applications/{id}` | Replace an application |
| PATCH | `/api/applications/{id}/status` | Move to another column: `{ "status": "INTERVIEW" }` |
| DELETE | `/api/applications/{id}` | Delete |

Example:

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@jobtrackr.dev","password":"demo1234"}' | jq -r .token)

curl -H "Authorization: Bearer $TOKEN" localhost:8080/api/applications
```

## Roadmap

- Drag and drop between columns (Angular CDK)
- Flyway database migrations
- Follow-up reminders and notes per application
- Refresh tokens

## Author

**Likith Panakanti** · [GitHub](https://github.com/likith-panakanti)
