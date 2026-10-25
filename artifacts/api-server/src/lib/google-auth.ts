import { createHash, randomBytes } from "node:crypto";
import cookieParser from "cookie-parser";
import { OAuth2Client, CodeChallengeMethod } from "google-auth-library";
import { Router, type RequestHandler, type CookieOptions } from "express";
import { getPool } from "@workspace/db";
import type { ApiServerConfig } from "../config.js";

const SESSION_AGE = 7 * 24 * 60 * 60 * 1000;
const STATE_AGE = 10 * 60 * 1000;
export type AuthSession = { userId: string; displayName: string; email: string; sessionId: string };
export function hashSession(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createGoogleAuth(config: ApiServerConfig) {
  const router = Router();
  const secure = new URL(config.googleRedirectUri).protocol === "https:";
  const sessionCookie = secure ? "__Host-specflow_session" : "specflow_session";
  const stateCookie = secure ? "__Host-specflow_oauth" : "specflow_oauth";
  const cookieOptions: CookieOptions = { httpOnly: true, secure, sameSite: "lax", path: "/" };
  const client = new OAuth2Client(config.googleClientId, config.googleClientSecret, config.googleRedirectUri);
  const parseCookieHeader = cookieParser(config.sessionSecret);
  const parseCookies: RequestHandler = (req, res, next) => {
    // Vercel pre-populates cookies, causing cookie-parser to skip signed-cookie
    // setup. Verify those cookies explicitly using the same server secret.
    if (req.cookies) {
      Object.assign(req, { secret: config.sessionSecret });
      req.signedCookies = cookieParser.signedCookies({ ...req.cookies }, config.sessionSecret);
      next();
      return;
    }
    parseCookieHeader(req, res, next);
  };
  const authenticate: RequestHandler = async (req, res, next) => {
    res.locals.authSession = null;
    const token: unknown = req.cookies?.[sessionCookie];
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) { next(); return; }
    try {
      const result = await getPool().query<AuthSession>(
        `SELECT user_id AS "userId", display_name AS "displayName", email,
          token_hash AS "sessionId" FROM auth_sessions WHERE token_hash = $1 AND expires_at > now()`,
        [hashSession(token)],
      );
      res.locals.authSession = result.rows[0] ?? null;
      next();
    } catch {
      res.status(503).json({ error: "Sign-in is temporarily unavailable. Please try again." });
    }
  };
  // Cookies authenticate automatically, so reject untrusted browser mutations.
  const protectMutations: RequestHandler = (req, res, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) &&
        (!req.get("origin") || !config.appOrigins.includes(req.get("origin")!))) {
      res.status(403).json({ error: "A trusted application origin is required." });
      return;
    }
    next();
  };
  router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.set("Referrer-Policy", "no-referrer");
    next();
  });
  router.get("/google", async (_req, res) => {
    const state = randomBytes(32).toString("hex");
    const nonce = randomBytes(32).toString("hex");
    const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync();
    res.cookie(stateCookie, JSON.stringify({ state, nonce, codeVerifier, expiresAt: Date.now() + STATE_AGE }),
      { ...cookieOptions, signed: true, maxAge: STATE_AGE });
    res.redirect(client.generateAuthUrl({
      scope: ["openid", "email", "profile"], state, nonce,
      code_challenge: codeChallenge, code_challenge_method: CodeChallengeMethod.S256,
      prompt: "select_account",
    }));
  });
  router.get("/google/callback", async (req, res) => {
    const raw: unknown = req.signedCookies?.[stateCookie];
    res.clearCookie(stateCookie, cookieOptions);
    const failed = () => res.redirect(`${config.appOrigin}/login?error=google_sign_in_failed`);
    if (typeof raw !== "string" || typeof req.query.code !== "string" || typeof req.query.state !== "string") {
      failed(); return;
    }
    try {
      const flow: unknown = JSON.parse(raw);
      if (!flow || typeof flow !== "object" || !("state" in flow) || !("nonce" in flow) ||
          !("codeVerifier" in flow) || !("expiresAt" in flow) || flow.state !== req.query.state ||
          typeof flow.nonce !== "string" || typeof flow.codeVerifier !== "string" ||
          typeof flow.expiresAt !== "number" || flow.expiresAt < Date.now()) { failed(); return; }
      const { tokens } = await client.getToken({ code: req.query.code, codeVerifier: flow.codeVerifier });
      if (!tokens.id_token) throw new Error("Missing ID token");
      const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: config.googleClientId });
      const identity = ticket.getPayload();
      if (!identity?.sub || !identity.email || !identity.email_verified || identity.nonce !== flow.nonce) {
        throw new Error("Unverified Google identity");
      }
      const token = randomBytes(32).toString("hex");
      const previous: unknown = req.cookies?.[sessionCookie];
      if (typeof previous === "string") {
        await getPool().query("DELETE FROM auth_sessions WHERE token_hash = $1", [hashSession(previous)]);
      }
      await getPool().query(
        `INSERT INTO auth_sessions (token_hash, user_id, display_name, email, expires_at) VALUES ($1, $2, $3, $4, $5)`,
        [hashSession(token), `google:${identity.sub}`, identity.name || identity.email, identity.email,
          new Date(Date.now() + SESSION_AGE)],
      );
      res.cookie(sessionCookie, token, { ...cookieOptions, maxAge: SESSION_AGE });
      res.redirect(`${config.appOrigin}/app`);
    } catch {
      // Never log authorization codes, tokens, or provider errors containing credentials.
      failed();
    }
  });
  router.get("/session", (_req, res) => {
    const session = res.locals.authSession as AuthSession | null;
    res.json({ user: session ? { id: session.userId, name: session.displayName, email: session.email } : null,
      sessionId: session?.sessionId ?? null });
  });
  router.post("/logout", async (req, res) => {
    const token: unknown = req.cookies?.[sessionCookie];
    if (typeof token === "string") {
      await getPool().query("DELETE FROM auth_sessions WHERE token_hash = $1", [hashSession(token)]);
    }
    res.clearCookie(sessionCookie, cookieOptions);
    res.status(204).end();
  });
  return { router, parseCookies, authenticate, protectMutations };
}
