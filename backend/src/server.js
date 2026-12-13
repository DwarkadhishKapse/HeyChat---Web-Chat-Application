import "dotenv/config";
import http from "node:http";
import app from "./app.js";
import connectDB from "./config/db.js";
import Chat from "./models/chat.model.js";
import Message from "./models/message.model.js";
import User from "./models/user.model.js";
import { initSocket } from "./socket.js";
import { heyAIUser } from "./utils/heyAIUser.js";

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
initSocket(server);

try {
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    throw new Error("MONGO_URI and JWT_SECRET are required");
  }
  await connectDB();
  await Promise.all([Chat.init(), User.init(), Message.init()]);
  await heyAIUser();
  server.listen(PORT, () => console.log("HeyChat server running on port " + PORT));
} catch (error) {
  console.error("Failed to start server:", error.message);
  process.exitCode = 1;
  await Chat.db.close();
}
