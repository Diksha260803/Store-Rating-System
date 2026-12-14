// /api/owner  -> only for role "owner"
import express from "express";
import pool from "../db.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = express.Router();
router.use(verifyToken, allowRoles("owner"));

// GET /api/owner/store  -> the owner's store + average rating
router.get("/store", asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT s.id, s.name, s.email, s.address,
            ROUND(AVG(r.rating), 1)::float AS average_rating, COUNT(r.id)::int AS total_ratings
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = $1
     GROUP BY s.id`,
    [req.user.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ message: "No store is assigned to you yet" });
  res.json(result.rows[0]);
}));

// GET /api/owner/ratings  -> users who rated the owner's store, with their ratings
router.get("/ratings", asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT u.id AS user_id, u.name, u.email, r.rating, r.updated_at
     FROM ratings r
     JOIN users u ON u.id = r.user_id
     JOIN stores s ON s.id = r.store_id
     WHERE s.owner_id = $1
     ORDER BY r.updated_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
}));

export default router;
