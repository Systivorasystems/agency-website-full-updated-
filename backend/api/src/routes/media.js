import { Router } from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { config } from "../config.js";
import { asyncHandler, HttpError, ok } from "../lib/http.js";
import { requireAdmin } from "../middleware/auth.js";

export const mediaRouter = Router();
mediaRouter.use(requireAdmin);

const IMAGE_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif" };
const VIDEO_TYPES = { "video/mp4": ".mp4", "video/webm": ".webm", "video/quicktime": ".mov" };
const IMAGE_MAX = 8 * 1024 * 1024;
const VIDEO_MAX = 100 * 1024 * 1024;

const uploadRoot = path.resolve(config.uploadDir);
const safeFolder = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40) || "misc";

function uploader(types, maxBytes) {
  return multer({
    limits: { fileSize: maxBytes, files: 1 },
    fileFilter: (_req, file, cb) =>
      types[file.mimetype] ? cb(null, true) : cb(new HttpError(400, "Unsupported file type.")),
    storage: multer.diskStorage({
      // The frontend appends `folder` before `file`, so it is already parsed here.
      destination: (req, _file, cb) => {
        const dir = path.join(uploadRoot, safeFolder(req.body?.folder));
        fs.mkdir(dir, { recursive: true }, (error) => cb(error, dir));
      },
      filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${types[file.mimetype]}`),
    }),
  }).single("file");
}

/** The browser-supplied MIME type can be faked, so check the file's real signature too. */
function matchesSignature(filePath, mimetype) {
  const fd = fs.openSync(filePath, "r");
  const head = Buffer.alloc(16);
  fs.readSync(fd, head, 0, 16, 0);
  fs.closeSync(fd);
  const at = (offset, text) => head.subarray(offset, offset + text.length).toString("latin1") === text;
  switch (mimetype) {
    case "image/jpeg":
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case "image/png":
      return at(1, "PNG");
    case "image/webp":
      return at(0, "RIFF") && at(8, "WEBP");
    case "image/avif":
      return at(4, "ftyp") && (at(8, "avif") || at(8, "avis"));
    case "video/mp4":
    case "video/quicktime":
      return at(4, "ftyp");
    case "video/webm":
      return head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3;
    default:
      return false;
  }
}

function handler(types, maxBytes) {
  const single = uploader(types, maxBytes);
  return [
    (req, res, next) => single(req, res, next),
    asyncHandler(async (req, res) => {
      const file = req.file;
      if (!file) throw new HttpError(400, "Choose a file to upload.");
      if (!matchesSignature(file.path, file.mimetype)) {
        await fs.promises.unlink(file.path).catch(() => {});
        throw new HttpError(400, "That file doesn't look like a valid " + (types === IMAGE_TYPES ? "image." : "video."));
      }
      const folder = path.basename(path.dirname(file.path));
      return ok(res, { url: `${config.uploadBaseUrl}/${folder}/${file.filename}` }, { status: 201 });
    }),
  ];
}

mediaRouter.post("/image", ...handler(IMAGE_TYPES, IMAGE_MAX));
mediaRouter.post("/video", ...handler(VIDEO_TYPES, VIDEO_MAX));
