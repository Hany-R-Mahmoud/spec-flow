# Local Development

## Requirements

- Node.js 24
- pnpm 10
- PostgreSQL access through `DATABASE_URL`

## Setup

```bash
pnpm install
cp .env.example .env
```

## Run

```bash
pnpm dev
```

Targeted startup:

```bash
pnpm dev:specflow
pnpm dev:api
pnpm dev:mockup
```

## Verify

```bash
pnpm build
pnpm run typecheck
```

## Environment

- `GOOGLE_OAUTH_CLIENT_ID`: Google web OAuth client ID
- `GOOGLE_OAUTH_CLIENT_SECRET`: server-only Google client secret
- `GOOGLE_OAUTH_REDIRECT_URI`: exact registered callback URL
- `AUTH_SESSION_SECRET`: random server-only secret of at least 32 characters
- `API_SERVER_URL`: API URL used by the Vite proxy
- `VITE_APP_URL`: public app origin
- `APP_ALLOWED_ORIGINS`: allowed browser origins for API mutations
- `INTEGRATION_SECRET_ENCRYPTION_KEY`: server-only integration secret key
- `AI_SECRET_ENCRYPTION_KEY`: server-only BYOK provider secret key
- `DATABASE_URL`: Neon Postgres connection string

For local sign-in, open `http://127.0.0.1:8080` and register
`http://127.0.0.1:8080/api/auth/google/callback` in the Google web client.
Set `VITE_APP_URL` to that origin and `GOOGLE_OAUTH_REDIRECT_URI` to that
callback. Browser API requests use the same-origin Vite proxy and session cookies.
Never put database, session, or OAuth secrets in `VITE_` variables.

## Troubleshooting

- Missing Google OAuth settings: confirm `.env` matches `.env.example`
- Missing `DATABASE_URL`: the API server will fail to boot
- Port conflict on `24549`: change `PORT` for the API server
- Port conflict on `8080`: change the Vite dev server port in the app config
