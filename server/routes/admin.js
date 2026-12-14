// /api/admin  -> only for role "admin"
import express from "express";
import bcrypt from "bcrypt";
import pool from "../db.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateName, validateEmail, validatePassword, validateAddress } from "../utils/validators.js";

const router = express.Router();
router.use(verifyToken, allowRoles("admin"));

// GET /api/admin/dashboard
router.get("/dashboard", asyncHandler(async (req, res) => {
  const users = await pool.query("SELECT COUNT(*)::int AS count FROM users");
  const stores = await pool.query("SELECT COUNT(*)::int AS count FROM stores");
  const ratings = await pool.query("SELECT COUNT(*)::int AS count FROM ratings");
  res.json({
    totalUsers: users.rows[0].count,
    totalStores: stores.rows[0].count,
    totalRatings: ratings.rows[0].count,
  });
}));

// POST /api/admin/users
router.post("/users", asyncHandler(async (req, res) => {
  const { name, email, password, address, role } = req.body;
  let error = validateName(name) || validateEmail(email) || validatePassword(password) || validateAddress(address);
  if (!error && !["admin", "user", "owner"].includes(role)) error = "Role must be admin, user or owner";
  if (error) return res.status(400).json({ message: error });

  const cleanEmail = email.trim().toLowerCase();
  const exists = await pool.query("SELECT id FROM users WHERE email = $1", [cleanEmail]);
  if (exists.rows.length > 0) return res.status(400).json({ message: "Email is already registered" });

  const hashed = await bcrypt.hash(password, 10);
  const result = await pool.query(
    "INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role",
    [name.trim(), cleanEmail, hashed, address || "", role]
  );
  res.status(201).json(result.rows[0]);
}));

// POST /api/admin/stores
router.post("/stores", asyncHandler(async (req, res) => {
  const { name, email, address, owner_id } = req.body;
  const error = validateName(name) || validateEmail(email) || validateAddress(address);
  if (error) return res.status(400).json({ message: error });

  const cleanEmail = email.trim().toLowerCase();
  const exists = await pool.query("SELECT id FROM stores WHERE email = $1", [cleanEmail]);
  if (exists.rows.length > 0) return res.status(400).json({ message: "A store with this email already exists" });

  let ownerId = null;
  if (owner_id) {
    const owner = await pool.query("SELECT id FROM users WHERE id = $1 AND role = 'owner'", [owner_id]);
    if (owner.rows.length === 0) return res.status(400).json({ message: "Selected owner is not a store owner" });
    const taken = await pool.query("SELECT id FROM stores WHERE owner_id = $1", [owner_id]);
    if (taken.rows.length > 0) return res.status(400).json({ message: "This owner already has a store" });
    ownerId = owner_id;
  }

  const result = await pool.query(
    "INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *",
    [name.trim(), cleanEmail, address || "", ownerId]
  );
  res.status(201).json(result.rows[0]);
}));

// GET /api/admin/users?name=&email=&address=&role=
router.get("/users", asyncHandler(async (req, res) => {
  const { name = "", email = "", address = "", role = "" } = req.query;
  const result = await pool.query(
    `SELECT id, name, email, address, role
     FROM users
     WHERE name ILIKE $1 AND email ILIKE $2 AND COALESCE(address, '') ILIKE $3
       AND ($4::text = '' OR role = $4::text)
     ORDER BY name`,
    [`%${name}%`, `%${email}%`, `%${address}%`, role]
  );
  res.json(result.rows);
}));

// GET /api/admin/users/:id  (owners also get their store + average rating)
router.get("/users/:id", asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid user id" });

  const userResult = await pool.query("SELECT id, name, email, address, role FROM users WHERE id = $1", [id]);
  if (userResult.rows.length === 0) return res.status(404).json({ message: "User not found" });
  const user = userResult.rows[0];

  let store = null;
  if (user.role === "owner") {
    const storeResult = await pool.query(
      `SELECT s.id, s.name, ROUND(AVG(r.rating), 1)::float AS average_rating, COUNT(r.id)::int AS total_ratings
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [id]
    );
    store = storeResult.rows[0] || null;
  }
  res.json({ user, store });
}));

// GET /api/admin/stores?name=&email=&address=
router.get("/stores", asyncHandler(async (req, res) => {
  const { name = "", email = "", address = "" } = req.query;
  const result = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, o.name AS owner_name,
            ROUND(AVG(r.rating), 1)::float AS average_rating, COUNT(r.id)::int AS total_ratings
     FROM stores s
     LEFT JOIN users o ON o.id = s.owner_id
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.name ILIKE $1 AND s.email ILIKE $2 AND COALESCE(s.address, '') ILIKE $3
     GROUP BY s.id, o.name
     ORDER BY s.name`,
    [`%${name}%`, `%${email}%`, `%${address}%`]
  );
  res.json(result.rows);
}));

// GET /api/admin/owners  (owners without a store, for the "Add store" dropdown)
router.get("/owners", asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT id, name, email FROM users
     WHERE role = 'owner' AND id NOT IN (SELECT owner_id FROM stores WHERE owner_id IS NOT NULL)
     ORDER BY name`
  );
  res.json(result.rows);
}));

export default router;
