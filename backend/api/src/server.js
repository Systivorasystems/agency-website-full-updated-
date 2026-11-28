import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { allowedOrigins, assertConfig, config } from "./config.js";
import { prisma } from "./lib/prisma.js";
import { ok } from "./lib/http.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { publicRouter } from "./routes/public.js";
import { authRouter } from "./routes/auth.js";
import { chatRouter } from "./routes/chat.js";
import { adminRouter } from "./routes/admin.js";
import { mediaRouter } from "./routes/media.js";

assertConfig();

const app = express();
app.disable("x-powered-by");
const proxy = config.trustProxy;
app.set("trust proxy", proxy === "false" ? false : /^\d+$/.test(proxy) ? Number(proxy) : proxy);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const origins = allowedOrigins();
app.use(
  cors({
    // Requests without an Origin header (the site's server functions, curl) are not browsers.
    origin: (origin, callback) =>
      !origin || origins.has(origin) ? callback(null, true) : callback(new Error("Origin not allowed")),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    maxAge: 600,
  }),
);
app.use(express.json({ limit: "2mb" }));

// Uploaded media (local disk). Use durable object storage before production.
app.use(
  "/uploads",
  express.static(path.resolve(config.uploadDir), {
    maxAge: "7d",
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  }),
);

const api = express.Router();

// The site's server functions call from one server IP, so this is a broad flood guard, not a per-visitor limit.
api.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 600,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({ success: false, message: "Too many requests. Please slow down." }),
  }),
);

api.get("/health", (_req, res) => ok(res, { status: "ok", uptime: Math.round(process.uptime()) }));
api.get("/health/db", async (_req, res) => {
  try {
    await prisma.$runCommandRaw({ ping: 1 });
    return ok(res, { database: "ok" });
  } catch {
    return res.status(503).json({ success: false, message: "Database unreachable" });
  }
});

api.use("/auth", authRouter);
api.use("/chat", chatRouter);
api.use("/admin/media", mediaRouter);
api.use("/admin", adminRouter);
api.use("/", publicRouter);

app.use("/api/v1", api);
app.use(notFound);
app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`Systivora API listening on http://localhost:${config.port}/api/v1`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
