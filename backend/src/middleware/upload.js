import { randomUUID } from "node:crypto";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";

const supportedTypes = new Set([
  "image/jpeg", "image/png", "image/webp", "image/gif", "image/avif",
  "video/mp4", "video/webm", "video/quicktime",
  "application/pdf", "text/plain", "text/csv", "application/zip",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, fields: 2, files: 1, parts: 4 },
  fileFilter: (_req, file, done) => {
    if (supportedTypes.has(file.mimetype)) return done(null, true);
    done(Object.assign(new Error("This file type is unsupported"), { status: 415 }));
  },
});

export function storeAttachment(file, messageType) {
  const resourceType = messageType === "file" ? "raw" : messageType;
  const suffix = resourceType === "raw" ? file.originalname.match(/\.[a-z0-9]{1,10}$/i)?.[0] : "";
  return new Promise((resolve, reject) => {
    const unavailable = () => reject(Object.assign(
      new Error("Attachment storage is unavailable"), { status: 502 },
    ));
    const stream = cloudinary.uploader.upload_stream({
      folder: "heychats",
      resource_type: resourceType,
      public_id: randomUUID() + (suffix ?? ""),
    }, (error, result) => {
      if (error) return unavailable();
      resolve({
        secure_url: result.secure_url,
        remove: () => cloudinary.uploader.destroy(result.public_id, { resource_type: resourceType }),
      });
    });
    stream.on("error", unavailable);
    stream.end(file.buffer);
  });
}
