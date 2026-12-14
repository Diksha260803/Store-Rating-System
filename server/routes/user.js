// /api/user  -> only for role "user"
import express from "express";
import pool from "../db.js";
import { verifyToken, allowRoles } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateRating } from "../utils/validators.js";

const router = express.Router();
router.use(verifyToken, allowRoles("user"));

// GET /api/user/stores?search=   (search matches name OR address)
router.get("/stores", asyncHandler(async (req, res) => {
  const search = req.query.search || "";
  const result = await pool.query(
    `SELECT s.id, s.name, s.address,
            ROUND(AVG(r.rating), 1)::float AS average_rating,
            COUNT(r.id)::int AS total_ratings,
            (SELECT rating FROM ratings WHERE user_id = $1 AND store_id = s.id) AS my_rating
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.name ILIKE $2 OR COALESCE(s.address, '') ILIKE $2
     GROUP BY s.id
     ORDER BY s.name`,
    [req.user.id, `%${search}%`]
  );
  res.json(result.rows);
}));

// GET /api/user/ratings/:storeId  -> { rating: 4 } or { rating: null }
router.get("/ratings/:storeId", asyncHandler(async (req, res) => {
  const result = await pool.query(
    "SELECT rating FROM ratings WHERE user_id = $1 AND store_id = $2",
    [req.user.id, req.params.storeId]
  );
  res.json({ rating: result.rows.length > 0 ? result.rows[0].rating : null });
}));

// POST /api/user/ratings   body: { store_id, rating }
router.post("/ratings", asyncHandler(async (req, res) => {
  const { store_id, rating } = req.body;
  const error = validateRating(rating);
  if (error) return res.status(400).json({ message: error });

  const store = await pool.query("SELECT id FROM stores WHERE id = $1", [store_id]);
  if (store.rows.length === 0) return res.status(404).json({ message: "Store not found" });

  const existing = await pool.query("SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2", [req.user.id, store_id]);
  if (existing.rows.length > 0) {
    return res.status(400).json({ message: "You already rated this store. Update your rating instead." });
  }

  await pool.query("INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)", [req.user.id, store_id, Number(rating)]);
  res.status(201).json({ message: "Rating submitted" });
}));

// PUT /api/user/ratings/:storeId   body: { rating }
router.put("/ratings/:storeId", asyncHandler(async (req, res) => {
  const error = validateRating(req.body.rating);
  if (error) return res.status(400).json({ message: error });

  const result = await pool.query(
    "UPDATE ratings SET rating = $1, updated_at = NOW() WHERE user_id = $2 AND store_id = $3",
    [Number(req.body.rating), req.user.id, req.params.storeId]
  );
  if (result.rowCount === 0) return res.status(404).json({ message: "You have not rated this store yet" });
  res.json({ message: "Rating updated" });
}));

export default router;
