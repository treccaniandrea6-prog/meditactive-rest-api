# MeditActive REST API

MeditActive REST API is a JSON RESTful backend built with Node.js and Express for the MeditActive platform.

MeditActive is a wellness-focused application designed to help users integrate meditation into their daily routine, set personal goals, and track progress through structured time intervals.

This project implements the backend logic required to manage users, objectives, intervals, and their relationships using a MySQL database.

---

## Tech Stack

- Node.js
- Express.js
- MySQL
- mysql2 (promise-based driver)
- Zod (schema validation)
- dotenv (environment configuration)

---

## Architecture

The project follows a modular and clean REST architecture:

src/
├── app.js
├── server.js
├── config/
├── db/
├── routes/
├── controllers/
├── middlewares/
└── validators/

Responsibilities are separated as follows:

- Routes: Define API endpoints
- Controllers: Business logic
- Validators: Request validation using Zod
- DB Layer: Parameterized queries (SQL injection safe)
- Middlewares: Error handling and 404 management

---

## Database

The database structure is defined in:

migrations.sql

Entities included:

- Users
- Objectives
- Intervals
- Interval_Objectives (many-to-many relationship)

Relationships:

- A user can have multiple intervals
- An interval can contain multiple objectives
- An objective can belong to multiple intervals

All queries use parameterized statements to prevent SQL injection.

---

## Setup Instructions

1. Clone the repository

git clone <your-repository-url>
cd meditactive-rest-api

2. Install dependencies

npm install

3. Configure environment variables

Create a .env file based on .env.example:

NODE_ENV=development
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=meditative_db

4. Run database migrations

Open MySQL:

mysql -u root -p

Then execute:

SOURCE migrations.sql;

5. Start the server

npm run dev

Server will run at:

http://localhost:3000

---

## API Endpoints

### Health Check

GET /health

---

## Users

Create user:

POST /users

Body:
{
"email": "andrea@example.com",
"firstName": "Andrea",
"lastName": "Treccani"
}

List users:

GET /users

Get user by ID:

GET /users/:id

Update user:

PUT /users/:id

Delete user:

DELETE /users/:id

---

## Objectives

Create objective:

POST /objectives

Body:
{
"title": "Meditate 10 minutes",
"description": "Daily mindfulness practice"
}

List objectives:

GET /objectives

Get objective by ID:

GET /objectives/:id

Update objective:

PATCH /objectives/:id

Delete objective:

DELETE /objectives/:id

---

## Intervals

Create interval:

POST /intervals

Body:
{
"userId": 1,
"startDate": "2026-02-20",
"endDate": "2026-02-28"
}

List intervals:

GET /intervals

Filter intervals by date range:

GET /intervals?startDate=2026-02-01&endDate=2026-02-28

Filter intervals by objective:

GET /intervals?objectiveIds=1

Get interval by ID:

GET /intervals/:id

Update interval:

PATCH /intervals/:id

Delete interval:

DELETE /intervals/:id

---

## Interval ↔ Objective Association

Link objective to interval:

POST /intervals/:intervalId/objectives/:objectiveId

Remove objective from interval:

DELETE /intervals/:intervalId/objectives/:objectiveId

---

## REST Principles Applied

- Clear resource naming
- Proper HTTP methods
- Appropriate status codes (200, 201, 204, 400, 404, 409, 500)
- JSON responses
- Validation before database operations
- Parameterized queries to prevent SQL injection
- Separation of concerns

---

## Testing

All endpoints can be tested using:

- curl
- Postman
- Insomnia

Example:

curl -X POST http://localhost:3000/users \
-H "Content-Type: application/json" \
-d '{"email":"test@example.com","firstName":"John","lastName":"Doe"}'

---

## Author

Andrea Treccani

This project was developed as part of a professional backend development training program and demonstrates the implementation of a secure and scalable REST API using Node.js and MySQL.
