// Starts the Express server and connects all route files
import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import userRoutes from "./routes/user.js";
import ownerRoutes from "./routes/owner.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ message: "Store Rating API is running" }));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/owner", ownerRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

pool
  .query("SELECT NOW()")
  .then(() => console.log("PostgreSQL connected"))
  .catch((err) => console.error("PostgreSQL connection failed:", err.message));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
