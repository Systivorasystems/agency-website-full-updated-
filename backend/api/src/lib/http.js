import { z } from "zod";

export class HttpError extends Error {
  constructor(status, message, errors = undefined) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.errors = errors;
  }
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/** Sends the `{ success, message, data, meta }` envelope the frontend expects. */
export function ok(res, data = null, options = {}) {
  const body = { success: true, data };
  if (options.message) body.message = options.message;
  if (options.pagination) body.meta = { pagination: options.pagination };
  return res.status(options.status ?? 200).json(body);
}

export function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  const errors = result.error.issues.map((issue) => ({
    field: String(issue.path[0] ?? "form"),
    message: issue.message,
  }));
  throw new HttpError(400, errors[0]?.message ?? "Invalid request", errors);
}

export function pageParams(query, { defaultLimit = 20, maxLimit = 100 } = {}) {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Math.floor(Number(query.limit)) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit, take: limit };
}

export function paginate(res, rows, total, { page, limit }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return ok(res, rows, {
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
}

const OBJECT_ID = /^[a-f0-9]{24}$/i;
export function objectId(id) {
  if (!OBJECT_ID.test(String(id))) throw new HttpError(404, "Not found");
  return String(id);
}

export const slugify = (value) =>
  String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ---------- Shared zod pieces ---------- */

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens for the slug.");

/** http(s) URL or a site-relative path. Blocks javascript:, data: and protocol-relative URLs. */
const isSafeUrl = (v) => /^https?:\/\//i.test(v) || (v.startsWith("/") && !v.startsWith("//"));

export const urlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === "" || isSafeUrl(v), "Enter a valid http(s) URL");

/** Optional text: "" and null both become null. */
export const nullableText = (max = 5000) =>
  z
    .union([z.string(), z.null()])
    .optional()
    .transform((v) => (typeof v === "string" ? (v.trim() === "" ? null : v.trim()) : v))
    .refine((v) => v == null || v.length <= max, `Must be under ${max} characters`);

export const nullableUrl = () =>
  z
    .union([urlSchema, z.null()])
    .optional()
    .transform((v) => (v === "" ? null : v));

export const stringList = (maxItems = 50, maxLen = 500) =>
  z
    .array(z.string().trim().max(maxLen))
    .max(maxItems)
    .transform((list) => list.filter(Boolean));

export const dateOrNull = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v, ctx) => {
    if (v === undefined) return undefined; // field omitted: leave unchanged on PATCH
    if (v === null || v === "") return null;
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) {
      ctx.addIssue({ code: "custom", message: "Invalid date" });
      return z.NEVER;
    }
    return d;
  });

/** Drops keys whose value is `undefined` so Prisma doesn't try to write them. */
export const defined = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

export const sortOrderBy = (sort, fallback) => {
  switch (sort) {
    case "order":
      return [{ sortOrder: "asc" }, { createdAt: "desc" }];
    case "oldest":
      return [{ createdAt: "asc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    default:
      return fallback;
  }
};
