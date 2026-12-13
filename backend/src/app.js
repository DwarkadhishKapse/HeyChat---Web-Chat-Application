import express from "express";
import cors from "cors";
import multer from "multer";
import { clientOrigins } from "./config/origins.js";
import authRoutes from "./routes/auth.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import messageRoutes from "./routes/message.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: clientOrigins(), allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

app.get("/", (_req, res) => res.send("HeyChat API running"));
app.use((_req, res) => res.status(404).json({ message: "Endpoint not found" }));

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === "LIMIT_FILE_SIZE";
    return res.status(tooLarge ? 413 : 400).json({
      message: tooLarge ? "Files must be 10 MB or smaller" : "Invalid attachment request",
    });
  }
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON" });
  if (error.type === "entity.too.large") return res.status(413).json({ message: "Request is too large" });
  if (error.status === 415 || error.status === 502) return res.status(error.status).json({ message: error.message });
  console.error("Request failed:", error.message);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

export default app;
