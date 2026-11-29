# Background PDF Sales Reporting Service

This service queues a sales report, aggregates source data in MongoDB, renders a PDF in a background worker, and stores the artifact on disk. The API only returns job metadata; it never transports the generated PDF through the job payload.

## Run it

1. Install Node.js 18+ and MongoDB.
2. Copy `.env.example` to `.env` and adjust `MONGODB_URI` if needed.
3. Run `npm install`.
4. Run `npm run seed` to add demo orders.
5. Run `npm start`.

Swagger UI is available at `http://localhost:3000/docs`.

Run `npm test` to execute the request validation and HTTP error-handling tests.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017` | MongoDB connection string |
| `MONGODB_DB` | `report_generator` | Database name |
| `ARTIFACT_DIR` | `./storage/reports` | Directory for generated PDFs |
| `REPORT_BASE_URL` | `http://localhost:3000` | Base URL returned in report links |
| `REPORT_WORKER_POLL_MS` | `1000` | Interval, in milliseconds, between worker polls |

## API flow

```powershell
$job = Invoke-RestMethod -Method Post -Uri http://localhost:3000/reports -ContentType 'application/json' -Body '{}'
Invoke-RestMethod -Uri "http://localhost:3000/reports/$($job.id)"
Invoke-WebRequest -Uri "http://localhost:3000/reports/$($job.id)/download" -OutFile report.pdf
```

`POST /reports` accepts an optional JSON object with ISO-8601 `from` and `to` dates and an optional `format` (`pdf`). A job starts as `pending`, is atomically claimed as `running`, and ends as `completed` or `failed`. Failed jobs can be requeued with `POST /reports/:id/retry`; download is available only after completion.

## Scheduling

The worker polls for queued jobs while the service is running; it does not create reports on a schedule. For recurring reports, invoke `POST /reports` from a platform scheduler. This keeps report scheduling separate from execution and works with multiple service instances.

## Collections

- `orders`: source data (`category`, `quantity`, `unitPrice`, `createdAt`)
- `reportJobs`: job state, filters, summary, and artifact metadata

`GET /reports` accepts optional `status`, `limit` (default 20, capped at 100), and non-negative integer `skip` query parameters.
