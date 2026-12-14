// /api/auth  -> register, login, change-password
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../db.js";
import { verifyToken } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateName, validateEmail, validatePassword, validateAddress } from "../utils/validators.js";

const router = express.Router();

// POST /api/auth/register  (public, always creates a normal user)
router.post("/register", asyncHandler(async (req, res) => {
  const { name, email, password, address } = req.body;
  const error = validateName(name) || validateEmail(email) || validatePassword(password) || validateAddress(address);
  if (error) return res.status(400).json({ message: error });

  const cleanEmail = email.trim().toLowerCase();
  const exists = await pool.query("SELECT id FROM users WHERE email = $1", [cleanEmail]);
  if (exists.rows.length > 0) return res.status(400).json({ message: "Email is already registered" });

  const hashed = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, 'user')",
    [name.trim(), cleanEmail, hashed, address || ""]
  );
  res.status(201).json({ message: "Registration successful. Please login." });
}));

// POST /api/auth/login  (public)
router.post("/login", asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [String(email).trim().toLowerCase()]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ message: "Invalid email or password" });

  const match = await bcrypt.compare(String(password), user.password);
  if (!match) return res.status(401).json({ message: "Invalid email or password" });

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}));

// PUT /api/auth/change-password  (any logged-in user)
router.put("/change-password", verifyToken, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword) return res.status(400).json({ message: "Current password is required" });
  const error = validatePassword(newPassword);
  if (error) return res.status(400).json({ message: error });

  const result = await pool.query("SELECT password FROM users WHERE id = $1", [req.user.id]);
  if (result.rows.length === 0) return res.status(404).json({ message: "User not found" });

  const match = await bcrypt.compare(String(currentPassword), result.rows[0].password);
  if (!match) return res.status(400).json({ message: "Current password is incorrect" });
  if (currentPassword === newPassword) {
    return res.status(400).json({ message: "New password must be different from the current password" });
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashed, req.user.id]);
  res.json({ message: "Password changed successfully" });
}));

export default router;
