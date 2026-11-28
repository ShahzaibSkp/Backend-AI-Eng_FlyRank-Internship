# Task Management REST API

An Express.js REST API for creating, reading, updating, and deleting to-do
tasks. Tasks are kept in memory while the server is running, and the API
includes interactive Swagger documentation.

## Install and run

Requires Node.js 18 or later. Install dependencies and run the test suite:

```bash
npm install
npm test
```

Start the API:

```bash
npm start
```

The API runs at `http://localhost:3000` by default. Set the `PORT` environment
variable to use another port. Swagger UI is available at
`http://localhost:3000/api-docs`.

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Return API name, version, and available endpoint paths |
| GET | `/api/health` | Check whether the API is running |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task with a required `title` |
| GET | `/api/tasks/:id` | Return one task by ID |
| PUT | `/api/tasks/:id` | Update a task's `title`, `completed` state, or both |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api-docs` | Open the Swagger API documentation |

Create a task with a JSON request body:

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy a book"}'
```

Tasks are stored in memory and are cleared when the server restarts. Titles
must be non-empty strings; `completed` must be a boolean. Updates must include
at least one of `title` or `completed`. Invalid request bodies return `400`,
unknown task IDs return `404`, and successful deletion returns `204`.

## Git ignore

The included `.gitignore` excludes dependencies, environment files, logs,
coverage output, and common operating-system files from Git.

## Swagger screenshot

![Swagger UI screenshot](Swagger%20(To-do%20opeations).png)
