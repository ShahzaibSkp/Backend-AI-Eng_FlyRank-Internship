# FlyRank.ai Backend & AI Engineering Internship

A portfolio documenting my completed Backend AI Engineering internship at
FlyRank.ai through six hands-on projects. The work follows my learning journey
from building REST APIs to developing database-backed services, authentication,
AI-powered workflows, background processing, and image relevance systems.

> **Internship milestone:** My capstone project was approved, and I received
> the internship completion certificate.

## Project journey

The projects are arranged to show how each stage builds on the backend concepts
introduced in the previous one.

### 1. Task Management REST API

Built a CRUD API for creating, viewing, updating, and deleting tasks. Added
request validation, clear HTTP error responses, automated API tests, and
interactive Swagger documentation.

**Technologies:** Node.js, Express, Swagger UI, Node.js test runner

[View the project](Task%20Management%20REST%20API/README.md)

### 2. MongoDB Persistent Tasks API

Extended the task service with MongoDB persistence and Mongoose models. Added
search and completion filters, reliable task IDs, database-backed validation,
and API tests.

**Technologies:** Node.js, Express, MongoDB, Mongoose, dotenv

[View the project](MongoDB%20Persistent%20Tasks%20API/README.md)

### 3. Supabase Authentication API

Integrated Supabase Auth for signup and login, added bearer-token-protected
routes, and documented the authentication flow with Swagger.

**Technologies:** Node.js, Express, Supabase Auth, JWT access tokens,
OpenAPI/Swagger

[View the project](SupaBase%20Authentication%20API/README.md)

### 4. AI-Powered Support Message Triage

Connected an API to Google Gemini to classify support messages. Used Zod to
validate structured model output, added timeouts and retries for transient
provider failures, and built a React demo frontend. The backend keeps the
provider API key off the browser and also supports OpenAI-compatible providers.

**Technologies:** Node.js, Express, Google Gemini, OpenAI-compatible APIs,
Zod, React, Vite, Vitest, Supertest

[View the project](AI%20Support%20Message-Triage/README.md)

### 5. Background PDF Sales Reporting

Built a MongoDB-backed reporting service that queues report jobs, processes
them with a background worker, tracks job status and failures, and creates
downloadable PDF reports.

**Technologies:** Node.js, Express, MongoDB, PDFKit, background workers,
Swagger UI, Node.js test runner

[View the project](Background%20PDF%20Sales%20Reporting/README.md)

### 6. AI Image Relevance & Auto-Tagging

Developed the capstone backend to classify images, validate AI-generated tags,
create embeddings, rank image candidates for articles, and flag mismatches.
Added retryable classification jobs, review endpoints, cost records, and an
evaluation script.

**Technologies:** Node.js, Express, Google Gemini, MongoDB, Zod, embeddings,
similarity ranking, Vitest

[View the project](AI%20Image%20Relevance%20Auto-Tagging/README.md)

## What I learned

### Backend engineering

- Design REST endpoints for CRUD operations and domain-specific workflows.
- Validate request bodies and query parameters, and return meaningful HTTP
  status codes for invalid input, missing resources, and service failures.
- Separate routes, application logic, configuration, persistence, and provider
  integrations into maintainable modules.
- Document and explore APIs using OpenAPI and Swagger UI.
- Configure services with environment variables and keep credentials out of
  frontend code and committed configuration.

### Databases and authentication

- Model and persist application data with MongoDB, using both Mongoose and the
  native MongoDB driver.
- Work with database-backed filtering, atomic ID allocation, job state, and
  data seeding.
- Integrate a managed identity provider with Supabase Auth and protect API
  routes using bearer access tokens.

### Applied AI

- Integrate Gemini and OpenAI-compatible model APIs into backend workflows.
- Request structured model responses and validate them with Zod before using
  them in application logic.
- Handle timeouts, retries, transient provider errors, confidence thresholds,
  and rejected or malformed model responses.
- Use embeddings and similarity ranking to connect article content with
  relevant images, and apply mismatch checks before making recommendations.
- Track AI operation costs and evaluate outcomes against a labeled demo set.

### Production-minded workflows and testing

- Run long-running work outside the request-response cycle with a background
  worker and persisted job states.
- Generate and serve PDF artifacts while keeping file data separate from job
  metadata.
- Test API behavior with Node.js's test runner, Vitest, and Supertest where
  included in a project.
- Build and run a small React/Vite frontend that communicates with a backend
  API without exposing server-side secrets.

## Technology overview

- **Languages and runtime:** JavaScript, Node.js
- **Backend:** Express, REST APIs, OpenAPI/Swagger
- **Data and identity:** MongoDB, Mongoose, Supabase Auth, JWT
- **AI and validation:** Google Gemini, OpenAI-compatible APIs, embeddings,
  similarity ranking, Zod
- **Frontend and tools:** React, Vite, PDFKit, Vitest, Supertest, dotenv

## Run a project

Each project has its own dependencies, scripts, and configuration. Open its
folder and README for project-specific setup instructions. In general:

1. Install the Node.js version and any services listed in that project's
   README.
2. Change into the project folder.
3. Install dependencies with `npm install`.
4. Create a local `.env` file using `.env.example` when provided, then set the
   required values.
5. Run the scripts documented in the project README.

Never commit API keys, database credentials, access tokens, or other secrets.
Keep them in local environment variables and use placeholder values in example
configuration files.

## Acknowledgements

I am grateful to **FlyRank.ai** for the Backend AI Engineering internship and
the opportunity to build practical projects while developing my backend and
applied AI engineering skills.
