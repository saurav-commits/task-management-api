# Task Management API

A production-style multi-tenant Task Management REST API built with Node.js, Express, PostgreSQL, Redis, BullMQ, and TypeORM.

The application supports organizations, role-based access control, projects, tasks, task assignments, comments, JWT authentication, background jobs, API documentation, automated tests, and Docker-based development.

## Features

- JWT authentication with access and refresh tokens
- User registration and login
- Token refresh and logout
- Multi-tenant organization architecture
- Role-based authorization
- Project management
- Task CRUD operations
- Soft deletion for projects and tasks
- Task assignment and removal
- Comment management
- PostgreSQL full-text task search
- Pagination and filtering
- Redis integration
- Background notification jobs using BullMQ
- Job status API
- Request validation using Zod
- Authentication rate limiting
- Security headers using Helmet
- Centralized error handling
- Swagger API documentation
- Automated testing with Jest and Supertest
- Docker and Docker Compose support
- Bruno API collection for manual API testing

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | Web framework |
| PostgreSQL | Primary database |
| TypeORM | Database access and migrations |
| Redis | Queue infrastructure |
| BullMQ | Background job processing |
| JWT | Authentication |
| Zod | Request validation |
| Jest | Automated testing |
| Supertest | HTTP API testing |
| Swagger | API documentation |
| Docker | Containerization |
| Bruno | API testing collection |

## Architecture

```text
src/
├── config/
│   ├── env.js
│   └── swagger.js
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── data-source.js
├── middleware/
│   ├── authenticate.js
│   ├── authorize.js
│   ├── errorHandler.js
│   └── validate.js
├── modules/
│   ├── auth/
│   ├── projects/
│   ├── tasks/
│   ├── comments/
│   ├── members/
│   └── jobs/
├── queues/
├── workers/
├── utils/
├── app.js
└── server.js