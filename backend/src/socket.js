import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { clientOrigins } from "./config/origins.js";
import { findMemberChat, isId } from "./middleware/chatAccess.js";
import User from "./models/user.model.js";

let io;

export const initSocket = (httpServer) => {
  const origins = clientOrigins();
  io = new Server(httpServer, {
    cors: { origin: origins },
    allowRequest: (req, done) => done(null, !req.headers.origin || origins.includes(req.headers.origin)),
  });
  const onlineUsers = new Map();

  io.use(async (socket, next) => {
    try {
      const { userId } = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      if (!isId(userId)) return next(new Error("Invalid session"));
      const user = await User.findById(userId).select("name isAI");
      if (!user || user.isAI) return next(new Error("Invalid session"));
      socket.userId = String(user._id);
      socket.data.name = user.name;
      next();
    } catch {
      next(new Error("Invalid session"));
    }
  });

  io.on("connection", async (socket) => {
    const { userId } = socket;
    await socket.join(userId);
    onlineUsers.set(userId, (onlineUsers.get(userId) ?? 0) + 1);
    io.emit("online-users", [...onlineUsers.keys()]);

    let activeChatId;
    let requestedChatId;
    let requestVersion = 0;
    const typingRoom = (chatId) => "chat:" + chatId;
    const leaveActiveChat = () => {
      if (!activeChatId) return;
      socket.to(typingRoom(activeChatId)).emit("stopTyping", { chatId: activeChatId });
      socket.leave(typingRoom(activeChatId));
      activeChatId = undefined;
    };

    socket.on("join-chat", async (chatId) => {
      if (!isId(chatId)) return;
      const version = ++requestVersion;
      requestedChatId = chatId;
      leaveActiveChat();
      try {
        const membership = await findMemberChat(chatId, userId);
        if (!membership || !socket.connected || version !== requestVersion) return;
        activeChatId = chatId;
        await socket.join(typingRoom(chatId));
      } catch (error) {
        console.error("Unable to join conversation:", error.message);
      }
    });

    socket.on("leave-chat", (chatId) => {
      if (requestedChatId !== chatId) return;
      requestedChatId = undefined;
      requestVersion++;
      leaveActiveChat();
    });

    socket.on("typing", (data) => {
      if (!activeChatId || data?.chatId !== activeChatId) return;
      socket.to(typingRoom(activeChatId)).except(userId).emit("typing", {
        chatId: activeChatId, username: socket.data.name,
      });
    });

    socket.on("stopTyping", (data) => {
      if (!activeChatId || data?.chatId !== activeChatId) return;
      socket.to(typingRoom(activeChatId)).except(userId).emit("stopTyping", { chatId: activeChatId });
    });

    socket.on("disconnecting", leaveActiveChat);
    socket.on("disconnect", () => {
      const remaining = onlineUsers.get(userId) - 1;
      if (remaining > 0) onlineUsers.set(userId, remaining);
      else onlineUsers.delete(userId);
      io.emit("online-users", [...onlineUsers.keys()]);
    });
  });

  return io;
};

export const getIO = () => io;
