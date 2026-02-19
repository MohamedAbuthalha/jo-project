import { User } from "../models/User.js";
import { ROLES } from "../utils/roles.js";
import { generateToken } from "../utils/generateToken.js";
import { logActivity } from "../utils/activityLogger.js";

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ message: "User with this email already exists" });
  }

  const userCount = await User.countDocuments();
  const role = userCount === 0 ? ROLES.ADMIN : ROLES.VIEWER;

  const user = await User.create({ name, email, password, role });
  const token = generateToken(user);

  await logActivity({
    actor: user._id,
    action: "user_registered",
    entityType: "User",
    entityId: user._id
  });

  res.status(201).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email });
  if (!user || !user.isActive) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = generateToken(user);

  await logActivity({
    actor: user._id,
    action: "user_logged_in",
    entityType: "User",
    entityId: user._id
  });

  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  });
};

export const getMe = async (req, res) => {
  const user = req.user;
  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  });
};

