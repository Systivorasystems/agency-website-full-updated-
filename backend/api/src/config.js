const env = process.env;

const list = (value) =>
  String(value ?? "")
    .split(",")
    .map((v) => v.trim().replace(/\/+$/, ""))
    .filter(Boolean);

export const config = {
  nodeEnv: env.NODE_ENV ?? "development",
  isProd: env.NODE_ENV === "production",
  port: Number(env.PORT) || 5000,
  trustProxy: env.TRUST_PROXY ?? (env.NODE_ENV === "production" ? "1" : "false"),
  jwtSecret: env.JWT_SECRET ?? "",
  jwtExpiresIn: env.JWT_EXPIRES_IN ?? "7d",
  saltRounds: Math.min(Math.max(Number(env.BCRYPT_SALT_ROUNDS) || 12, 10), 15),
  clientUrls: list(env.CLIENT_URLS),
  frontendUrl: (env.FRONTEND_URL ?? "http://localhost:8080").replace(/\/+$/, ""),
  uploadDir: env.UPLOAD_DIR ?? "uploads",
  uploadBaseUrl: (env.UPLOAD_BASE_URL ?? `http://localhost:${Number(env.PORT) || 5000}/uploads`).replace(/\/+$/, ""),
  smtpUrl: env.SMTP_URL ?? "",
  emailFrom: env.EMAIL_FROM ?? "Systivora <no-reply@localhost>",
  notifyEmail: env.CONTACT_NOTIFICATION_EMAIL ?? "",
  geminiKey: env.GEMINI_API_KEY ?? "",
  geminiModel: env.GEMINI_MODEL ?? "gemini-3.1-flash-lite",
};

export function assertConfig() {
  if (!env.MONGODB_URI) throw new Error("MONGODB_URI is not set. Copy .env.example to .env first.");
  if (config.jwtSecret.length < 16)
    throw new Error("JWT_SECRET is missing or too short (use a long random string).");
  if (config.isProd && config.jwtSecret.length < 32)
    throw new Error("JWT_SECRET must be at least 32 characters in production.");
}

/** Origins allowed by CORS. Local Vite/TanStack ports are always allowed outside production. */
export function allowedOrigins() {
  const dev = config.isProd ? [] : ["http://localhost:8080", "http://localhost:5173", "http://localhost:3000"];
  return new Set([...config.clientUrls, ...dev]);
}
