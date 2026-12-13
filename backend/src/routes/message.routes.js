import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { requireChatMember } from "../middleware/chatAccess.js";
import { upload } from "../middleware/upload.js";
import {
  sendMessage, sendFileMessage, getMessages, markAsDelivered, markAsSeen,
} from "../controllers/message.controller.js";

const router = express.Router();
router.post("/", protect, requireChatMember, sendMessage);
router.post("/send-file", protect, upload.single("file"), requireChatMember, sendFileMessage);
router.post("/:chatId/attachments", protect, requireChatMember, upload.single("file"), sendFileMessage);
router.get("/:chatId", protect, requireChatMember, getMessages);
router.post("/delivered", protect, markAsDelivered);
router.post("/seen", protect, requireChatMember, markAsSeen);

export default router;
