# Copilot Instructions

## Project overview

- This repository is the TypeScript/Node.js reference implementation of the Awesome Pizza API.
- It uses Express 5 and runs with `tsx`.
- Keep this implementation consistent with the API contract in `docs/openapi.yaml` and with the `.NET`, Java, and Python ports when behavior is shared.
- The application is currently a demo: data is stored in memory and authentication uses fixed demo credentials/tokens.

## Repository layout

- `src/api/server.ts`: Express application, middleware, routes, request validation, authentication, and server startup.
- `src/api/database.ts`: in-memory menu and order data plus order lookup/update helpers.
- `src/model/Model.ts`: shared TypeScript types.
- `docs/openapi.yaml`: authoritative HTTP API contract.
- `package.json`: npm scripts and dependencies.
- `README.md`: local setup and endpoint summary.

## Commands

- Install dependencies: `npm install`
- Start the API: `npm start`
- The server listens on `PORT` or port `3000`.
- There is currently no test, lint, or build script. Do not claim that these scripts exist.
- For focused verification, start the server and exercise endpoints with `curl`. Stop or reuse the server cleanly.

## TypeScript and code style

- Use TypeScript for application code and preserve the existing CommonJS package mode.
- Import Express types from `express` and use `Request`, `Response`, and `NextFunction` where needed.
- Prefer the existing types in `src/model/Model.ts`, especially `order`, `menu_entry`, and `OrderStatus` semantics.
- Keep validation explicit at route boundaries.
- Trim non-empty string values before storing them.
- Use positive numbers for order item quantities.
- Preserve the existing CANCELED spelling in status values and API contracts.
- Match the surrounding 4-space indentation and semicolon style.
- Avoid adding unnecessary abstractions, dependencies, or configuration for small changes.

## API behavior

- Use the route paths and response shape documented in `docs/openapi.yaml`.
- Successful API responses conventionally include:
  - `success: true`
  - `data` when an entity or collection is returned
  - `message` describing the operation
- Error responses conventionally include:
  - `success: false`
  - `error`
  - optionally `message`
- Use status codes consistently:
  - `400` for invalid or missing request data
  - `401` for missing or invalid bearer authentication
  - `403` for authenticated non-admin access
  - `404` for an unknown order
  - `201` for successful order creation
  - `200` for successful reads and updates
  - `500` for unexpected server failures
- Public menu and order routes are not behind authentication unless the OpenAPI contract or requirement explicitly says otherwise.
- Login is a demo: `username: user`, `password: pass`, and the fixed admin bearer token in `server.ts`.
- Protected routes currently depend on the fixed token and role handling; do not present this demo authentication as production security.

## Data and domain rules

- `dailyMenu` and `orders` are exported in-memory collections.
- Mutations reset when the process restarts.
- Order creation assigns a generated `id`, defaults status to `RECEIVED`, and stores the trimmed sender.
- Valid order statuses are `RECEIVED`, `DELIVERING`, `DELIVERED`, and `CANCELED`.
- Updates are partial and must preserve fields that are not supplied.
- Contents must be a non-empty array; every item needs a non-empty name and a positive quantity.

## Change workflow

- Read `docs/openapi.yaml` before changing endpoints, request fields, response fields, or status codes.
- Update `README.md` when a setup, run, or endpoint summary change affects user-visible documentation.
- Update shared types when changing model fields or status values.
- Keep route validation, database helpers, and OpenAPI examples aligned.
- Add focused tests if test tooling is introduced; otherwise verify behavior with `npm start` and direct HTTP requests.
- Do not replace the in-memory model with a database or weaken demo authentication unless the task explicitly requests that architectural change.
