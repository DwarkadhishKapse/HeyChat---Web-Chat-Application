import User from "../models/user.model.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { generateToken } from "../utils/token.js";
import { getIO } from "../socket.js";

const profile = (user) => ({ _id: user._id, id: user._id, name: user.name, email: user.email });
const normalizeEmail = (email) => typeof email === "string" ? email.trim().toLowerCase() : "";

export const signup = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  const displayName = typeof name === "string" ? name.trim() : "";
  const address = normalizeEmail(email);

  if (!displayName || displayName.length > 80) {
    return res.status(400).json({ message: "Enter a name of up to 80 characters" });
  }
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.endsWith("@system.local")) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }
  if (typeof password !== "string" || password.length < 6 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ message: "Use at least 6 characters and at most 72 bytes for your password" });
  }

  try {
    const user = await User.create({ name: displayName, email: address, password: await hashPassword(password) });
    res.status(201).json({ message: "Signup successful", user: profile(user) });
    getIO()?.emit("people-changed");
  } catch (error) {
    if (error.code !== 11000) throw error;
    res.status(400).json({ message: "An account with that email already exists" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  const address = normalizeEmail(email);
  if (!address || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Enter your email and password" });
  }

  const user = await User.findOne({ email: address, isAI: { $ne: true } });
  if (!user || !await comparePassword(password, user.password)) {
    return res.status(400).json({ message: "Invalid email or password" });
  }
  res.json({ message: "Login successful", token: generateToken(user._id), user: profile(user) });
};

export const getMe = (req, res) => res.json({ user: profile(req.user) });
