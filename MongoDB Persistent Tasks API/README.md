# Persistent Task Management API

This project builds on the Task Management REST API with MongoDB persistence,
so tasks remain available after the server restarts.

## Why MongoDB?

MongoDB fits the JavaScript stack used by this API and is already available through MongoDB Compass. Mongoose provides schema validation and a clear model layer while the HTTP API remains unchanged. Unlike the original in-memory array, tasks remain available after the Node.js process restarts.

## Requirements

- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Run the project

```bash
npm install
cp .env.example .env
npm start
```

On Windows Command Prompt, use `copy .env.example .env`.

The default database is `task_api` at `mongodb://127.0.0.1:27017/task_api`. MongoDB creates the database and collection automatically. On the first successful startup, the server inserts three starter tasks. Later restarts do not insert duplicates.

To use Atlas, set `MONGODB_URI` in `.env` to your connection string.

## Endpoints

- `GET /api/health`
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api-docs`

The request and response format remains consistent with the initial task API.
A task has `id`, `title`, and `completed` fields.

Optional filters are also available:

- `GET /api/tasks?search=mongo`
- `GET /api/tasks?done=true`

`search` matches a case-insensitive literal substring in the title. `done` must
be exactly `true` or `false`. Task IDs must be positive integers. Create requests
require a non-empty `title`; `completed` is optional and defaults to `false`.
Updates accept one or both of `title` and `completed`, and reject empty bodies
or unknown fields.

The numeric task ID sequence is maintained atomically in MongoDB, so concurrent
task creation does not assign duplicate IDs. Existing task collections are
accounted for when the server starts.

## Configuration and Git

Copy `.env.example` to `.env` and set `MONGODB_URI` to your local or Atlas
connection string. Do not commit `.env`; `.gitignore` excludes environment
files, dependency directories, and generated logs while allowing the safe
`.env.example` template to be committed.

Install dependencies with `npm install`. Run the test suite with `npm test`.

## Example requests

```bash
curl http://localhost:3000/api/tasks
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d "{\"title\":\"Review MongoDB indexes\"}"
curl -X PUT http://localhost:3000/api/tasks/1 -H "Content-Type: application/json" -d "{\"completed\":true}"
curl -X DELETE http://localhost:3000/api/tasks/1
```

## MongoDB Compass checks

Open the `task_api` database and the `tasks` collection in Compass. Create a task through the API, restart the server, and refresh Compass or `GET /api/tasks` to confirm that the document is still present.

Equivalent MongoDB shell checks:

```javascript
db.tasks.find()
db.tasks.find({ completed: true })
db.tasks.countDocuments()
db.tasks.updateMany({}, { $set: { completed: true } })
db.tasks.deleteMany({ completed: true })
```

The API immediately reflects changes made manually in Compass or the MongoDB shell.

## a screenshot of your database viewer

![App Dashboard](screenshots/Screenshot%202026-10-04%20172234.png)

## one example MongoDB query executed

![App Dashboard](screenshots/Screenshot%202026-10-04%20172126.png)
