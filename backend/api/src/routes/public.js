import { Router } from "express";
import crypto from "node:crypto";
import { z } from "zod";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";
import {
  asyncHandler,
  HttpError,
  objectId,
  ok,
  pageParams,
  paginate,
  parse,
} from "../lib/http.js";
import { sendMail } from "../lib/mailer.js";
import {
  blogOut,
  projectOut,
  serviceOut,
  settingsOut,
  testimonialOut,
} from "../lib/serializers.js";

export const publicRouter = Router();

const MAX_CONTACTS_PER_HOUR = 5;

/* ---------- Read endpoints ---------- */

publicRouter.get(
  "/services",
  asyncHandler(async (_req, res) => {
    const rows = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return ok(res, rows.map((s) => serviceOut(s)));
  }),
);

publicRouter.get(
  "/projects",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const where = { status: "PUBLISHED" };
    const [rows, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.project.count({ where }),
    ]);
    return paginate(res, rows.map((p) => projectOut(p)), total, paging);
  }),
);

publicRouter.get(
  "/projects/:slug",
  asyncHandler(async (req, res) => {
    const project = await prisma.project.findFirst({
      where: { slug: req.params.slug, status: "PUBLISHED" },
    });
    if (!project) throw new HttpError(404, "Project not found");
    return ok(res, projectOut(project, { detail: true }));
  }),
);

publicRouter.get(
  "/blogs",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const where = { status: "PUBLISHED" };
    const [rows, total] = await Promise.all([
      prisma.blog.findMany({
        where,
        include: { author: true },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.blog.count({ where }),
    ]);
    return paginate(res, rows.map((b) => blogOut(b)), total, paging);
  }),
);

publicRouter.get(
  "/blogs/:slug",
  asyncHandler(async (req, res) => {
    const post = await prisma.blog.findFirst({
      where: { slug: req.params.slug, status: "PUBLISHED" },
      include: { author: true },
    });
    if (!post) throw new HttpError(404, "Article not found");
    return ok(res, blogOut(post, { detail: true }));
  }),
);

publicRouter.get(
  "/testimonials",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query, { defaultLimit: 50 });
    const where = { isApproved: true };
    const [rows, total] = await Promise.all([
      prisma.testimonial.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.testimonial.count({ where }),
    ]);
    return paginate(res, rows.map((t) => testimonialOut(t)), total, paging);
  }),
);

publicRouter.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    const settings = await prisma.settings.findUnique({ where: { key: "main" } });
    return ok(res, settingsOut(settings));
  }),
);

/* ---------- Write endpoints ---------- */

const phone = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v) => (typeof v === "string" && v.trim() ? v.trim() : null))
  .refine((v) => v === null || (v.length <= 30 && /^\+?[\d\s()-]{6,}$/.test(v)), {
    message: "Please enter a valid phone number",
  });

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(255),
  phone,
  subject: z.string().trim().min(1, "Please add a subject").max(150),
  message: z.string().trim().min(10, "Please tell us a little more").max(5000),
  serviceId: z.string().optional(),
  website: z.string().max(500).optional(),
});

publicRouter.post(
  "/contact",
  asyncHandler(async (req, res) => {
    const data = parse(contactSchema, req.body);
    // Honeypot: bots fill the hidden field. Pretend it worked and store nothing.
    if (data.website) return ok(res, null, { status: 201 });

    const since = new Date(Date.now() - 60 * 60 * 1000);
    const recent = await prisma.contact.count({
      where: { email: data.email, createdAt: { gte: since } },
    });
    if (recent >= MAX_CONTACTS_PER_HOUR)
      throw new HttpError(429, "Too many messages from this email address. Please try again later.");

    let serviceId = null;
    if (data.serviceId) {
      try {
        const service = await prisma.service.findUnique({ where: { id: objectId(data.serviceId) } });
        serviceId = service?.id ?? null;
      } catch {
        serviceId = null;
      }
    }

    const contact = await prisma.contact.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
        serviceId,
      },
    });

    // Fire and forget: the enquiry is already saved.
    void sendMail({
      to: config.notifyEmail,
      replyTo: contact.email,
      subject: `New enquiry: ${contact.subject}`,
      text: `From: ${contact.name} <${contact.email}>\nPhone: ${contact.phone ?? "-"}\n\n${contact.message}`,
    });

    return ok(res, null, { status: 201, message: "Thanks! We'll be in touch soon." });
  }),
);

const emailOnly = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(255),
  website: z.string().max(500).optional(),
});

publicRouter.post(
  "/newsletter",
  asyncHandler(async (req, res) => {
    const data = parse(emailOnly, req.body);
    if (data.website) return ok(res, null, { status: 201 });

    const existing = await prisma.subscriber.findUnique({ where: { email: data.email } });
    if (existing) {
      if (existing.unsubscribedAt)
        await prisma.subscriber.update({
          where: { id: existing.id },
          data: { unsubscribedAt: null, consentAt: new Date() },
        });
    } else {
      await prisma.subscriber.create({
        data: {
          email: data.email,
          unsubscribeToken: crypto.randomBytes(24).toString("hex"),
        },
      });
    }
    return ok(res, null, { status: 201, message: "You're subscribed." });
  }),
);

publicRouter.post(
  "/newsletter/unsubscribe",
  asyncHandler(async (req, res) => {
    const { token } = parse(z.object({ token: z.string().min(10).max(200) }), req.body);
    const subscriber = await prisma.subscriber.findUnique({ where: { unsubscribeToken: token } });
    if (!subscriber) throw new HttpError(404, "This unsubscribe link is invalid.");
    if (!subscriber.unsubscribedAt)
      await prisma.subscriber.update({
        where: { id: subscriber.id },
        data: { unsubscribedAt: new Date() },
      });
    return ok(res, null, { message: "You have been unsubscribed." });
  }),
);

const EVENTS = [
  "quote_click",
  "quote_submit",
  "whatsapp_click",
  "email_click",
  "demo_click",
  "demo_request",
];

publicRouter.post(
  "/tracking",
  asyncHandler(async (req, res) => {
    const data = parse(
      z.object({
        event: z.enum(EVENTS),
        page: z
          .string()
          .max(500)
          .transform((p) => (p.split(/[?#]/)[0] || "/").slice(0, 200))
          .refine((p) => p.startsWith("/"), "Invalid page"),
        detail: z.string().trim().max(100).optional(),
      }),
      req.body,
    );
    await prisma.conversionEvent.create({
      data: { event: data.event.toUpperCase(), page: data.page, detail: data.detail ?? null },
    });
    return ok(res, null, { status: 201 });
  }),
);
