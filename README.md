# Backend & AI Development Journey

A portfolio of web development projects documenting my growth in backend
engineering and applied AI. The projects progress from REST API fundamentals
to database-backed services, authentication, AI-assisted workflows, report
generation, and image analysis.

> **Milestone:** I have completed the FlyRank.ai Backend AI Engineering
> internship. My capstone project was approved, and I received the internship
> completion certificate.

## Project journey

### 1. Task Management REST API

A lightweight Express API for creating, listing, updating, and deleting tasks,
with interactive Swagger documentation.

**Stack:** Node.js, Express, Swagger UI

[Explore the project](Task%20Management%20REST%20API/README.md)

### 2. Persistent Task Management API

An extension of the task API that persists task data in MongoDB through
Mongoose, with optional search and completion filters.

**Stack:** Node.js, Express, MongoDB, Mongoose

[Explore the project](MongoDB%20Persistent%20Tasks%20API/README.md)

### 3. Supabase Authentication API

An Express API with Supabase-powered signup and login, JWT-protected routes,
and an interactive API reference.

**Stack:** Node.js, Express, Supabase Auth

[Explore the project](SupaBase%20Authentication%20API/README.md)

### 4. AI-Powered Support Message Triage API

A support-message triage service that uses Gemini to classify requests and
validates model responses, with a React demo frontend.

**Stack:** Node.js, Express, Gemini, Zod, React, Vite

[Explore the project](AI%20Support%20Message-Triage/README.md)

### 5. Background PDF Sales Reporting Service

A MongoDB-backed service that queues report jobs, processes them in a
background worker, and makes generated PDF reports available for download.

**Stack:** Node.js, Express, MongoDB, PDFKit

[Explore the project](Background%20PDF%20Sales%20Reporting/README.md)

### 6. AI Image Relevance & Auto-Tagging API

An image-analysis backend that classifies images, generates embeddings, ranks
image candidates for articles, and guards against mismatches.

**Stack:** Node.js, Express, Gemini, MongoDB, Zod

[Explore the project](AI%20Image%20Relevance%20Auto-Tagging/README.md)

## What this journey covers

- Designing REST APIs and handling HTTP requests.
- Persisting application data with MongoDB and Mongoose.
- Adding authentication and protecting API routes.
- Integrating AI providers and validating structured model output.
- Testing services and documenting endpoints.
- Processing background jobs and generating downloadable reports.
- Applying embeddings and relevance checks to image discovery.

## Running a project

Each project has its own dependencies, scripts, and configuration. Open its
folder and README for project-specific instructions. In general:

1. Install Node.js, and any additional services listed in the project README.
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
the opportunity to build practical web development projects as part of my
learning journey.
