// Wraps async route functions so errors go to errorHandler (Express 4 needs this)
export const asyncHandler = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === "23505") {
    return res.status(400).json({ message: "This record already exists" });
  }
  res.status(500).json({ message: "Server error. Please try again." });
}
