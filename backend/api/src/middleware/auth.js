import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";
import { asyncHandler, HttpError } from "../lib/http.js";

export const signToken = (admin) =>
  jwt.sign({ sub: admin.id, tv: admin.tokenVersion }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

/** Requires `Authorization: Bearer <token>` from a current admin session. */
export const requireAdmin = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new HttpError(401, "Please sign in to continue.");

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, "Your session has expired. Please sign in again.");
  }
  const admin = await prisma.admin.findUnique({ where: { id: String(payload.sub) } });
  if (!admin || admin.tokenVersion !== payload.tv)
    throw new HttpError(401, "Your session has expired. Please sign in again.");

  req.admin = admin;
  next();
});
