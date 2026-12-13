import User from "../models/user.model.js";
import { participantFields } from "../services/message.service.js";

export const getUsers = async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id }, isAI: { $ne: true } })
    .select(participantFields)
    .sort({ name: 1, _id: 1 });
  res.json(users);
};
