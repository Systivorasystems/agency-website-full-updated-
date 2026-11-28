import { HttpError } from "../lib/http.js";
import { config } from "../config.js";

export const notFound = (_req, _res, next) => next(new HttpError(404, "Route not found"));

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }
  // multer
  if (err?.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "That file is too large." : "The file could not be uploaded.";
    return res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ success: false, message });
  }
  // malformed JSON body
  if (err?.type === "entity.parse.failed")
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  if (err?.type === "entity.too.large")
    return res.status(413).json({ success: false, message: "Request body is too large" });
  // CORS rejection
  if (err?.message === "Origin not allowed")
    return res.status(403).json({ success: false, message: "Origin not allowed" });
  // Prisma unique constraint (duplicate slug / email)
  if (err?.code === "P2002")
    return res
      .status(409)
      .json({ success: false, message: "That value is already in use (slug or email must be unique)." });
  if (err?.code === "P2025")
    return res.status(404).json({ success: false, message: "Not found" });

  console.error(err);
  return res.status(500).json({
    success: false,
    message: config.isProd ? "Something went wrong on our side." : String(err?.message ?? err),
  });
}
