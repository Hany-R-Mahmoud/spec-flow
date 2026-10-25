# Decision Log

| Date | Status | Area | Decision | Owner | Link |
|---|---|---|---|---|---|
| 2026-05-15 | Accepted | Docs | Create repo-owned docs under `docs/` and use them as the canonical onboarding surface | Codex | [overview](../overview.md) |
| 2026-05-15 | Accepted | Workflow | Support adaptive intake from existing content and phase-level step skills with local skill persistence first | Codex | [adaptive intake](../adaptive-intake-and-step-skills.md) |
| 2026-05-15 | Accepted | AI Security | Gate live AI behind workspace BYOK provider config; no-key workspaces stay in manual mode with generation and custom skills disabled | Codex | [spec 024](../../specs/024-byok-live-ai-workflow/spec.md) |
| 2026-05-16 | Accepted | AI Capability | Keep AI capability derived from the API as the single source of truth; manual mode continues the flow, and empty workspaces are not seeded with demo projects | Codex | [key flows](../key-flows.md) |
| 2026-10-25 | Accepted | Auth and data | Replace Clerk with Google OAuth and hashed cookie sessions; each user owns a personal workspace. Replace Supabase with a fresh Neon database without data migration. User approved the personal-workspace model. | User | [local development](../local-development.md) |
