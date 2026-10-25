import express from "express";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { createGoogleAuth } from "./lib/google-auth.js";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";
import type { ApiServerConfig } from "./config.js";

export function createApp(config: ApiServerConfig): ReturnType<typeof express> {
  const app = express();
  const corsMiddleware = cors({
    origin: config.appOrigins,
    credentials: true,
  });

  // Let CORS handle preflight before auth. Browser Authorization requests
  // trigger OPTIONS checks, and authentication must not reject unauthenticated
  // probes before CORS can answer them.
  app.use(corsMiddleware);
  app.use(
    pinoHttp({
      logger,
      serializers: {
        req(req) {
          return {
            id: req.id,
            method: req.method,
            url: req.url?.split("?")[0],
          };
        },
        res(res) {
          return {
            statusCode: res.statusCode,
          };
        },
      },
    }),
  );
  const auth = createGoogleAuth(config);
  app.use(auth.parseCookies);
  app.use(auth.protectMutations);
  app.use(auth.authenticate);
  app.use("/api/auth", auth.router);
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", router);

  return app;
}

export default createApp;
