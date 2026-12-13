import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { isId } from "./chatAccess.js";

export async function protect(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json({ message: "Sign in to continue" });

  let userId;
  try {
    ({ userId } = jwt.verify(token, process.env.JWT_SECRET));
  } catch {
    return res.status(401).json({ message: "Your session has expired. Sign in again." });
  }
  if (!isId(userId)) return res.status(401).json({ message: "Invalid session" });

  const user = await User.findById(userId).select("name email isAI");
  if (!user || user.isAI) return res.status(401).json({ message: "Invalid session" });
  req.user = user;
  next();
}

export default protect;
