import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    directKey: String,
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    isGroupChat: {
      type: Boolean,
      default: false,
    },
    lastMessage: {
      type: String,
      default: "",
    },
    // This is used for sorting chats
    lastMessageAt: {
      type: Date,
    },
    unreadCount: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true },
);

chatSchema.index({ directKey: 1 }, { unique: true, sparse: true });
chatSchema.index({ participants: 1, lastMessageAt: -1 });

const Chat = mongoose.model("Chat", chatSchema);
export default Chat;
