import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Text Message
    content: {
      type: String,
      trim: true,
      default: "",
    },
    clientId: String,

    // File -> media
    fileUrl: {
      type: String,
    },
    fileName: {
      type: String, // can be image-png, video-mp4, application/pdf
    },
    fileSize: {
      type: Number,
    },

    messageType: {
      type: String,
      enum: ["text", "image", "video", "file"],
      default: "text",
    },

    delivered: {
      type: Boolean,
      default: false,
    },
    deliveredAt: {
      type: Date,
    },
    seen: {
      type: Boolean,
      default: false,
    },
    seenAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

messageSchema.index({ chat: 1, createdAt: 1, _id: 1 });
messageSchema.index({ chat: 1, seen: 1, sender: 1 });
messageSchema.index(
  { chat: 1, sender: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: "string" } } },
);

const Message = mongoose.model("Message", messageSchema);
export default Message;
