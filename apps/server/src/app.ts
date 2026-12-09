import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { waitlistRouter } from "./routes/waitlist.js";

export function createApp() {
  const app = express();
  const origins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  app.disable("x-powered-by");
  // The site proxies /api/* from Next.js on the same host, so trust the
  // forwarded client address from loopback only. Otherwise every visitor
  // would share one rate-limit bucket.
  const trustProxy = process.env.TRUST_PROXY;
  app.set("trust proxy", trustProxy === undefined ? "loopback" : /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy);
  app.use(helmet());
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: "10kb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use(
    "/api/waitlist",
    rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: "draft-8", legacyHeaders: false }),
    waitlistRouter,
  );

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Something went wrong on our side." });
  };
  app.use(onError);

  return app;
}
