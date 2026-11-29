import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import {
  asyncHandler,
  dateOrNull,
  defined,
  HttpError,
  nullableText,
  nullableUrl,
  objectId,
  ok,
  pageParams,
  paginate,
  parse,
  slugSchema,
  sortOrderBy,
  stringList,
  urlSchema,
} from "../lib/http.js";
import { requireAdmin } from "../middleware/auth.js";
import {
  blogOut,
  contactOut,
  eventOut,
  projectOut,
  serviceOut,
  settingsOut,
  subscriberOut,
  testimonialOut,
} from "../lib/serializers.js";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

const STATUSES = ["DRAFT", "PUBLISHED"];
const CONTACT_STATUSES = ["NEW", "IN_PROGRESS", "RESOLVED", "SPAM", "ARCHIVED"];
const EVENTS = ["QUOTE_CLICK", "QUOTE_SUBMIT", "WHATSAPP_CLICK", "EMAIL_CLICK", "DEMO_CLICK", "DEMO_REQUEST"];

const text = (max, min = 0) => z.string().trim().min(min).max(max);
const reorderSchema = z.object({
  items: z
    .array(z.object({ id: z.string(), sortOrder: z.number().int().min(0).max(100000) }))
    .min(1)
    .max(200),
});

async function reorder(model, body) {
  const { items } = parse(reorderSchema, body);
  await prisma.$transaction(
    items.map((item) => model.update({ where: { id: objectId(item.id) }, data: { sortOrder: item.sortOrder } })),
  );
}

const statusFilter = (value) => (STATUSES.includes(String(value)) ? String(value) : undefined);

/* ============================ Projects ============================ */

const projectFields = z.object({
  title: text(200, 1),
  slug: slugSchema,
  shortDescription: text(600, 1),
  fullDescription: text(20000, 1),
  subtitle: text(300).optional(),
  category: text(60, 1),
  categoryLabel: nullableText(60),
  status: z.enum(STATUSES),
  stage: text(40, 1),
  workType: nullableText(40),
  icon: text(60),
  tone: text(30),
  tags: stringList(30, 60),
  thumbnailUrl: nullableUrl(),
  imageAlt: nullableText(300),
  gallery: z.array(urlSchema).max(40).transform((l) => l.filter(Boolean)),
  liveUrl: nullableUrl(),
  githubUrl: nullableUrl(),
  serviceSlug: nullableText(120),
  videoUrl: nullableUrl(),
  summary: nullableText(5000),
  challenge: nullableText(5000),
  solution: nullableText(5000),
  features: stringList(40, 300),
  role: nullableText(200),
  outcome: nullableText(2000),
  sortOrder: z.number().int().min(0).max(100000),
  isFeatured: z.boolean(),
  completedAt: dateOrNull,
  seoTitle: nullableText(200),
  seoDescription: nullableText(400),
  technologies: stringList(40, 60),
});
const projectCreate = projectFields.partial().required({
  title: true,
  slug: true,
  shortDescription: true,
  fullDescription: true,
});
const projectUpdate = projectFields.partial();

adminRouter.get(
  "/projects",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const where = defined({ status: statusFilter(req.query.status) });
    const [rows, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: sortOrderBy(req.query.sort, [{ createdAt: "desc" }]),
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.project.count({ where }),
    ]);
    return paginate(res, rows.map((p) => projectOut(p, { admin: true })), total, paging);
  }),
);

// Registered before `/:id` so "reorder" is not read as an id.
adminRouter.patch(
  "/projects/reorder",
  asyncHandler(async (req, res) => {
    await reorder(prisma.project, req.body);
    return ok(res, null, { message: "Order saved" });
  }),
);

adminRouter.get(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    const row = await prisma.project.findUnique({ where: { id: objectId(req.params.id) } });
    if (!row) throw new HttpError(404, "Project not found");
    return ok(res, projectOut(row, { admin: true }));
  }),
);

adminRouter.post(
  "/projects",
  asyncHandler(async (req, res) => {
    const data = parse(projectCreate, req.body);
    const row = await prisma.project.create({
      data: {
        ...defined(data),
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
      },
    });
    return ok(res, projectOut(row, { admin: true }), { status: 201 });
  }),
);

adminRouter.patch(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    const id = objectId(req.params.id);
    const data = parse(projectUpdate, req.body);
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, "Project not found");
    const patch = defined(data);
    if (data.status === "PUBLISHED" && !existing.publishedAt) patch.publishedAt = new Date();
    const row = await prisma.project.update({ where: { id }, data: patch });
    return ok(res, projectOut(row, { admin: true }));
  }),
);

adminRouter.delete(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    await prisma.project.delete({ where: { id: objectId(req.params.id) } });
    return ok(res, null, { message: "Project deleted" });
  }),
);

/* ============================== Blogs ============================== */

const readingMinutes = (content) =>
  Math.max(1, Math.ceil(String(content).trim().split(/\s+/).filter(Boolean).length / 200));

const blogFields = z.object({
  title: text(200, 1),
  slug: slugSchema,
  excerpt: text(600, 1),
  content: z.string().min(1).max(200000),
  category: text(80, 1),
  tags: stringList(20, 60),
  featuredImageUrl: nullableUrl(),
  featuredImageAlt: nullableText(300),
  status: z.enum(STATUSES),
  seoTitle: nullableText(200),
  seoDescription: nullableText(400),
});
const blogCreate = blogFields.partial().required({
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  category: true,
});
const blogUpdate = blogFields.partial();

adminRouter.get(
  "/blogs",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const where = defined({ status: statusFilter(req.query.status) });
    const [rows, total] = await Promise.all([
      prisma.blog.findMany({
        where,
        include: { author: true },
        orderBy: sortOrderBy(req.query.sort, [{ createdAt: "desc" }]),
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.blog.count({ where }),
    ]);
    return paginate(res, rows.map((b) => blogOut(b, { admin: true })), total, paging);
  }),
);

adminRouter.get(
  "/blogs/:id",
  asyncHandler(async (req, res) => {
    const row = await prisma.blog.findUnique({
      where: { id: objectId(req.params.id) },
      include: { author: true },
    });
    if (!row) throw new HttpError(404, "Article not found");
    return ok(res, blogOut(row, { admin: true }));
  }),
);

adminRouter.post(
  "/blogs",
  asyncHandler(async (req, res) => {
    const data = parse(blogCreate, req.body);
    const row = await prisma.blog.create({
      data: {
        ...defined(data),
        readingTimeMinutes: readingMinutes(data.content),
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
        authorId: req.admin.id,
      },
      include: { author: true },
    });
    return ok(res, blogOut(row, { admin: true }), { status: 201 });
  }),
);

adminRouter.patch(
  "/blogs/:id/publish",
  asyncHandler(async (req, res) => {
    const id = objectId(req.params.id);
    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, "Article not found");
    const row = await prisma.blog.update({
      where: { id },
      data: { status: "PUBLISHED", publishedAt: existing.publishedAt ?? new Date() },
      include: { author: true },
    });
    return ok(res, blogOut(row, { admin: true }));
  }),
);

adminRouter.patch(
  "/blogs/:id/unpublish",
  asyncHandler(async (req, res) => {
    const row = await prisma.blog.update({
      where: { id: objectId(req.params.id) },
      data: { status: "DRAFT" },
      include: { author: true },
    });
    return ok(res, blogOut(row, { admin: true }));
  }),
);

adminRouter.patch(
  "/blogs/:id",
  asyncHandler(async (req, res) => {
    const id = objectId(req.params.id);
    const data = parse(blogUpdate, req.body);
    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, "Article not found");
    const patch = defined(data);
    if (data.content !== undefined) patch.readingTimeMinutes = readingMinutes(data.content);
    if (data.status === "PUBLISHED" && !existing.publishedAt) patch.publishedAt = new Date();
    const row = await prisma.blog.update({ where: { id }, data: patch, include: { author: true } });
    return ok(res, blogOut(row, { admin: true }));
  }),
);

adminRouter.delete(
  "/blogs/:id",
  asyncHandler(async (req, res) => {
    await prisma.blog.delete({ where: { id: objectId(req.params.id) } });
    return ok(res, null, { message: "Article deleted" });
  }),
);

/* =========================== Testimonials =========================== */

const testimonialFields = z.object({
  clientName: text(100, 1),
  companyName: nullableText(150),
  role: nullableText(150),
  clientImageUrl: nullableUrl(),
  message: text(2000, 1),
  rating: z.number().int().min(1).max(5),
  isApproved: z.boolean(),
  sortOrder: z.number().int().min(0).max(100000),
});
const testimonialCreate = testimonialFields.partial().required({ clientName: true, message: true });

adminRouter.get(
  "/testimonials",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const approved = req.query.approved === "true" ? true : req.query.approved === "false" ? false : undefined;
    const where = defined({ isApproved: approved });
    const [rows, total] = await Promise.all([
      prisma.testimonial.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.testimonial.count({ where }),
    ]);
    return paginate(res, rows.map((t) => testimonialOut(t, { admin: true })), total, paging);
  }),
);

adminRouter.post(
  "/testimonials",
  asyncHandler(async (req, res) => {
    const row = await prisma.testimonial.create({ data: defined(parse(testimonialCreate, req.body)) });
    return ok(res, testimonialOut(row, { admin: true }), { status: 201 });
  }),
);

adminRouter.patch(
  "/testimonials/:id/approve",
  asyncHandler(async (req, res) => {
    const { isApproved } = parse(z.object({ isApproved: z.boolean() }), req.body);
    const row = await prisma.testimonial.update({
      where: { id: objectId(req.params.id) },
      data: { isApproved },
    });
    return ok(res, testimonialOut(row, { admin: true }));
  }),
);

adminRouter.patch(
  "/testimonials/:id",
  asyncHandler(async (req, res) => {
    const data = defined(parse(testimonialFields.partial(), req.body));
    const row = await prisma.testimonial.update({ where: { id: objectId(req.params.id) }, data });
    return ok(res, testimonialOut(row, { admin: true }));
  }),
);

adminRouter.delete(
  "/testimonials/:id",
  asyncHandler(async (req, res) => {
    await prisma.testimonial.delete({ where: { id: objectId(req.params.id) } });
    return ok(res, null, { message: "Testimonial deleted" });
  }),
);

/* ============================= Services ============================= */

const serviceFields = z.object({
  title: text(150, 1),
  slug: slugSchema,
  shortDescription: text(600, 1),
  description: text(10000, 1),
  intro: nullableText(3000),
  icon: nullableText(60),
  imageUrl: nullableUrl(),
  features: stringList(40, 300),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(100000),
  tone: text(30),
  serviceGroup: z.enum(["DEVELOPMENT", "DESIGN", "GROWTH"]),
  forWho: stringList(30, 300),
  deliverables: stringList(40, 300),
  included: stringList(40, 300),
  notIncluded: stringList(40, 300),
  tools: stringList(60, 80),
  seoTitle: nullableText(200),
  seoDescription: nullableText(400),
  showOnHome: z.boolean(),
});
const serviceCreate = serviceFields.partial().required({
  title: true,
  slug: true,
  shortDescription: true,
  description: true,
});

adminRouter.get(
  "/services",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const [rows, total] = await Promise.all([
      prisma.service.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.service.count(),
    ]);
    return paginate(res, rows.map((s) => serviceOut(s, { admin: true })), total, paging);
  }),
);

adminRouter.patch(
  "/services/reorder",
  asyncHandler(async (req, res) => {
    await reorder(prisma.service, req.body);
    return ok(res, null, { message: "Order saved" });
  }),
);

adminRouter.post(
  "/services",
  asyncHandler(async (req, res) => {
    const row = await prisma.service.create({ data: defined(parse(serviceCreate, req.body)) });
    return ok(res, serviceOut(row, { admin: true }), { status: 201 });
  }),
);

adminRouter.patch(
  "/services/:id",
  asyncHandler(async (req, res) => {
    const data = defined(parse(serviceFields.partial(), req.body));
    const row = await prisma.service.update({ where: { id: objectId(req.params.id) }, data });
    return ok(res, serviceOut(row, { admin: true }));
  }),
);

adminRouter.delete(
  "/services/:id",
  asyncHandler(async (req, res) => {
    const id = objectId(req.params.id);
    // Keep past enquiries: detach them from the service instead of blocking the delete.
    await prisma.contact.updateMany({ where: { serviceId: id }, data: { serviceId: null } });
    await prisma.service.delete({ where: { id } });
    return ok(res, null, { message: "Service deleted" });
  }),
);

/* ============================== Settings ============================== */

const settingsSchema = z.object({
  companyName: text(150, 1).optional(),
  tagline: nullableText(300),
  logoUrl: nullableUrl(),
  contactEmail: nullableText(255),
  phone: nullableText(40),
  whatsapp: nullableText(40),
  address: nullableText(300),
  reach: nullableText(200),
  reachNote: nullableText(300),
  businessHours: nullableText(200),
  homeIntro: nullableText(3000),
  socialLinks: z
    .record(z.string().max(40), z.union([urlSchema, z.null()]))
    .optional()
    .transform((links) =>
      links === undefined
        ? undefined
        : Object.fromEntries(Object.entries(links).filter(([, v]) => v && v.trim())),
    ),
  stats: z
    .record(z.string().max(40), z.union([z.string().max(60), z.number()]))
    .optional()
    .transform((stats) =>
      stats === undefined
        ? undefined
        : Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, String(v)])),
    ),
  metaTitle: nullableText(200),
  metaDescription: nullableText(400),
  metaKeywords: nullableText(400),
  ogImageUrl: nullableUrl(),
  homeImageUrl: nullableUrl(),
  aboutImageUrl: nullableUrl(),
});

adminRouter.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    const settings = await prisma.settings.findUnique({ where: { key: "main" } });
    return ok(res, settingsOut(settings));
  }),
);

adminRouter.put(
  "/settings",
  asyncHandler(async (req, res) => {
    const data = defined(parse(settingsSchema, req.body));
    const row = await prisma.settings.upsert({
      where: { key: "main" },
      update: data,
      create: { key: "main", ...data },
    });
    return ok(res, settingsOut(row));
  }),
);

/* ============================== Contacts ============================== */

adminRouter.get(
  "/contacts",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const status = CONTACT_STATUSES.includes(String(req.query.status)) ? String(req.query.status) : undefined;
    const search = String(req.query.search ?? "").trim().slice(0, 100);
    const where = defined({
      status,
      OR: search
        ? [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { subject: { contains: search, mode: "insensitive" } },
          ]
        : undefined,
    });
    const [rows, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        include: { service: true },
        orderBy: sortOrderBy(req.query.sort, [{ createdAt: "desc" }]),
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.contact.count({ where }),
    ]);
    return paginate(res, rows.map((c) => contactOut(c, { detail: true })), total, paging);
  }),
);

adminRouter.get(
  "/contacts/:id",
  asyncHandler(async (req, res) => {
    const row = await prisma.contact.findUnique({
      where: { id: objectId(req.params.id) },
      include: { service: true },
    });
    if (!row) throw new HttpError(404, "Enquiry not found");
    return ok(res, contactOut(row, { detail: true }));
  }),
);

adminRouter.patch(
  "/contacts/:id",
  asyncHandler(async (req, res) => {
    const data = defined(
      parse(
        z.object({
          status: z.enum(CONTACT_STATUSES).optional(),
          adminNotes: nullableText(5000),
        }),
        req.body,
      ),
    );
    const row = await prisma.contact.update({
      where: { id: objectId(req.params.id) },
      data,
      include: { service: true },
    });
    return ok(res, contactOut(row, { detail: true }));
  }),
);

adminRouter.delete(
  "/contacts/:id",
  asyncHandler(async (req, res) => {
    await prisma.contact.delete({ where: { id: objectId(req.params.id) } });
    return ok(res, null, { message: "Enquiry deleted" });
  }),
);

/* ============================= Newsletter ============================= */

adminRouter.get(
  "/newsletter",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const search = String(req.query.search ?? "").trim().slice(0, 100);
    const where = search ? { email: { contains: search, mode: "insensitive" } } : {};
    const [rows, total] = await Promise.all([
      prisma.subscriber.findMany({
        where,
        orderBy: sortOrderBy(req.query.sort, [{ createdAt: "desc" }]),
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.subscriber.count({ where }),
    ]);
    return paginate(res, rows.map(subscriberOut), total, paging);
  }),
);

adminRouter.delete(
  "/newsletter/:id",
  asyncHandler(async (req, res) => {
    await prisma.subscriber.delete({ where: { id: objectId(req.params.id) } });
    return ok(res, null, { message: "Subscriber removed" });
  }),
);

/* ============================== Analytics ============================== */

// Registered before any `/:id`-style route (there is none) and kept above the list for clarity.
adminRouter.get(
  "/analytics/stats",
  asyncHandler(async (_req, res) => {
    const counts = await Promise.all(EVENTS.map((event) => prisma.conversionEvent.count({ where: { event } })));
    const byEvent = Object.fromEntries(EVENTS.map((event, i) => [event, counts[i]]));
    return ok(res, { counts: byEvent, total: counts.reduce((a, b) => a + b, 0) });
  }),
);

adminRouter.get(
  "/analytics",
  asyncHandler(async (req, res) => {
    const paging = pageParams(req.query);
    const event = String(req.query.event ?? "").toUpperCase();
    const where = EVENTS.includes(event) ? { event } : {};
    const [rows, total] = await Promise.all([
      prisma.conversionEvent.findMany({
        where,
        orderBy: sortOrderBy(req.query.sort, [{ createdAt: "desc" }]),
        skip: paging.skip,
        take: paging.take,
      }),
      prisma.conversionEvent.count({ where }),
    ]);
    return paginate(res, rows.map(eventOut), total, paging);
  }),
);
