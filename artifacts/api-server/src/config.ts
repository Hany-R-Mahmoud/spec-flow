import path from "node:path";
import { config as loadEnv } from "dotenv";

const ENV_PATHS = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../../.env"),
];
const DEFAULT_APP_ORIGINS = [
  "http://localhost:8080",
  "http://127.0.0.1:8080",
];

export type ApiServerConfig = {
  googleClientId: string;
  googleClientSecret: string;
  googleRedirectUri: string;
  sessionSecret: string;
  appOrigin: string;
  appOrigins: string[];
  databaseUrl: string;
  integrationSecretEncryptionKey: string | null;
  port: number;
};

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required server env: ${name}`);
  }

  return value;
}

function loadLocalEnv(): void {
  for (const envPath of ENV_PATHS) {
    loadEnv({ path: envPath });
  }
}

function readAppOrigin(): string {
  const configured = process.env.VITE_APP_URL?.trim();
  if (configured) {
    return configured;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl}`;
  }

  throw new Error("Missing required server env: VITE_APP_URL");
}

function normalizeOrigin(value: string): string {
  try {
    return new URL(value).origin;
  } catch {
    throw new Error(`Invalid app origin: "${value}"`);
  }
}

function readVercelOrigins(): string[] {
  return [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .map((value) => normalizeOrigin(value.startsWith("http") ? value : `https://${value}`));
}

function parseAllowedOrigins(appOrigin: string): string[] {
  const configured = process.env.APP_ALLOWED_ORIGINS
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map(normalizeOrigin) ?? [];

  const merged = new Set<string>([
    normalizeOrigin(appOrigin),
    ...configured,
    ...readVercelOrigins(),
    ...DEFAULT_APP_ORIGINS.map(normalizeOrigin),
  ]);

  return [...merged];
}

export function loadApiServerConfig(): ApiServerConfig {
  loadLocalEnv();

  const googleClientId = readRequiredEnv("GOOGLE_OAUTH_CLIENT_ID");
  const googleClientSecret = readRequiredEnv("GOOGLE_OAUTH_CLIENT_SECRET");
  const googleRedirectUri = readRequiredEnv("GOOGLE_OAUTH_REDIRECT_URI");
  const sessionSecret = readRequiredEnv("AUTH_SESSION_SECRET");
  if (sessionSecret.length < 32) {
    throw new Error("AUTH_SESSION_SECRET must contain at least 32 characters.");
  }
  const databaseUrl = readRequiredEnv("DATABASE_URL");
  const appOrigin = normalizeOrigin(readAppOrigin());
  const callback = new URL(googleRedirectUri);
  if (callback.pathname !== "/api/auth/google/callback" ||
      (callback.protocol !== "https:" &&
        !(callback.protocol === "http:" && ["localhost", "127.0.0.1"].includes(callback.hostname)))) {
    throw new Error("GOOGLE_OAUTH_REDIRECT_URI must be an HTTPS callback URL (HTTP allowed on localhost).");
  }

  const rawPort = process.env.PORT?.trim() ?? "24549";
  const port = Number(rawPort);

  if (Number.isNaN(port) || port <= 0) {
    throw new Error(`Invalid PORT value: "${rawPort}"`);
  }

  return {
    googleClientId,
    googleClientSecret,
    googleRedirectUri,
    sessionSecret,
    appOrigin,
    appOrigins: parseAllowedOrigins(appOrigin),
    databaseUrl,
    integrationSecretEncryptionKey:
      process.env.INTEGRATION_SECRET_ENCRYPTION_KEY?.trim() ?? null,
    port,
  };
}
