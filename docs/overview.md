# Overview

## Purpose

SpecFlow AI turns rough product input into structured breakdowns, stories,
review output, and export-ready handoff.

Fresh workspaces start empty. No demo project/session rows are created for a
new account.

## Users / Use Cases

- Product managers shaping vague ideas into usable delivery artifacts
- Design and engineering teams reviewing scope, warnings, and readiness before
  handoff
- Teams exporting approved work into downstream delivery tools

## Runtime Components

- `artifacts/specflow-ai/`: React + Vite app for landing, login, dashboard,
  workflow, review, export, and settings screens
- `artifacts/api-server/`: Express 5 API for auth-scoped behavior, persistence,
  generation, and exports
- `lib/api-spec/`: OpenAPI source used for code generation
- `lib/api-client-react/`: generated React client for API calls
- `lib/api-zod/`: generated Zod contracts and shared response types
- `lib/db/`: Drizzle schema, SQL audit/hardening scripts, and database helpers

## Boundaries And Integrations

- Google sign-in handles authentication
- Neon Postgres backs persistence
- Vercel hosts the deployed app and runtime routing
- BYOK AI is optional. When no validated provider exists, the app stays in
  manual mode and still supports editing and handoff
- BYOK provider state includes both the saved API key and the provider base URL
  so validation and generation use one shared workspace configuration
- Jira and GitHub exports are present in the product flow, but the exact
  production configuration is `Unknown / verify`

## Unknowns

- `Unknown / verify`: whether the app and API always deploy together or can be
  split into separate production projects
- `Unknown / verify`: which environments have live Jira and GitHub export
  credentials configured
