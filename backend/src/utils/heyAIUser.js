import { randomUUID } from "node:crypto";
import User from "../models/user.model.js";
import { hashPassword } from "./password.js";

export async function heyAIUser() {
  const existing = await User.findOne({ isAI: true }).select("_id isAI");
  if (existing) return existing;

  try {
    return await User.findOneAndUpdate(
      { email: "heyai@system.local", isAI: true },
      { $setOnInsert: { name: "HeyAI", password: await hashPassword(randomUUID()) } },
      { returnDocument: "after", upsert: true },
    ).select("_id isAI");
  } catch (error) {
    if (error.code !== 11000) throw error;
    const bot = await User.findOne({ isAI: true }).select("_id isAI");
    if (!bot) throw error;
    return bot;
  }
}
