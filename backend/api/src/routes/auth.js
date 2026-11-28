import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";
import { asyncHandler, HttpError, ok, parse } from "../lib/http.js";
import { requireAdmin, signToken } from "../middleware/auth.js";
import { emailEnabled, sendMail } from "../lib/mailer.js";

export const authRouter = Router();

const limiter = (max, windowMs) =>
  rateLimit({
    windowMs,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res
        .status(429)
        .json({ success: false, message: "Too many attempts. Please wait a while and try again." }),
  });

const email = z.string().trim().toLowerCase().email("Please enter a valid email address").max(255);
const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(200)
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/[0-9]/, "Include a number.");

const adminOut = (a) => ({ id: a.id, name: a.name, email: a.email, role: a.role });
const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

// Compared against when the email is unknown so login timing doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

authRouter.post(
  "/login",
  limiter(10, 15 * 60 * 1000),
  asyncHandler(async (req, res) => {
    const { email: address, password: given } = parse(
      z.object({ email, password: z.string().min(1, "Password is required").max(200) }),
      req.body,
    );
    const admin = await prisma.admin.findUnique({ where: { email: address } });
    const valid = await bcrypt.compare(given, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !valid) throw new HttpError(401, "Incorrect email or password.");
    return ok(res, { token: signToken(admin), admin: adminOut(admin) });
  }),
);

// Tokens are stateless; the browser discards its copy. Kept so the frontend's logout call succeeds.
authRouter.post("/logout", (_req, res) => ok(res, null, { message: "Signed out" }));

authRouter.get("/me", requireAdmin, (req, res) => ok(res, adminOut(req.admin)));

authRouter.post(
  "/forgot-password",
  limiter(5, 60 * 60 * 1000),
  asyncHandler(async (req, res) => {
    const { email: address } = parse(z.object({ email }), req.body);
    // Same answer whether or not the account exists.
    const message = "If that email belongs to an admin account, a reset link has been sent.";
    const admin = await prisma.admin.findUnique({ where: { email: address } });
    if (admin) {
      const token = crypto.randomBytes(32).toString("hex");
      await prisma.admin.update({
        where: { id: admin.id },
        data: {
          resetTokenHash: sha256(token),
          resetTokenExpires: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
      const link = `${config.frontendUrl}/auth/reset-password?email=${encodeURIComponent(
        admin.email,
      )}&token=${token}`;
      if (emailEnabled) {
        await sendMail({
          to: admin.email,
          subject: "Reset your Systivora admin password",
          text: `Use this link within one hour to choose a new password:\n\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
        });
      } else if (!config.isProd) {
        console.log(`[dev] SMTP_URL not set. Password reset link for ${admin.email}:\n${link}`);
      }
    }
    return ok(res, { message });
  }),
);

authRouter.post(
  "/reset-password",
  limiter(10, 60 * 60 * 1000),
  asyncHandler(async (req, res) => {
    const input = parse(
      z.object({ email, token: z.string().min(10).max(200), newPassword: password }),
      req.body,
    );
    const admin = await prisma.admin.findUnique({ where: { email: input.email } });
    const expected = admin?.resetTokenHash ?? "";
    const given = sha256(input.token);
    const matches =
      expected.length === given.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(given));
    if (!admin || !matches || !admin.resetTokenExpires || admin.resetTokenExpires < new Date())
      throw new HttpError(400, "This reset link is invalid or has expired. Request a new one.");

    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        passwordHash: await bcrypt.hash(input.newPassword, config.saltRounds),
        resetTokenHash: null,
        resetTokenExpires: null,
        tokenVersion: { increment: 1 },
      },
    });
    return ok(res, { message: "Your password has been updated. You can sign in now." });
  }),
);

authRouter.patch(
  "/change-password",
  requireAdmin,
  limiter(10, 15 * 60 * 1000),
  asyncHandler(async (req, res) => {
    const input = parse(
      z.object({ currentPassword: z.string().min(1).max(200), newPassword: password }),
      req.body,
    );
    if (!(await bcrypt.compare(input.currentPassword, req.admin.passwordHash)))
      throw new HttpError(400, "Your current password is incorrect.");
    const updated = await prisma.admin.update({
      where: { id: req.admin.id },
      data: {
        passwordHash: await bcrypt.hash(input.newPassword, config.saltRounds),
        tokenVersion: { increment: 1 },
      },
    });
    return ok(res, { token: signToken(updated) });
  }),
);
