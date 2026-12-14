// Same rules as server/utils/validators.js. Each returns an error message or null.
export function validateName(name) {
  const n = String(name || "").trim();
  if (n.length < 20 || n.length > 60) return "Name must be between 20 and 60 characters";
  return null;
}

export function validateEmail(email) {
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  return ok ? null : "Enter a valid email address";
}

export function validatePassword(password) {
  const p = String(password || "");
  if (p.length < 8 || p.length > 16) return "Password must be 8 to 16 characters";
  if (!/[A-Z]/.test(p)) return "Password must contain at least one uppercase letter";
  if (!/[^A-Za-z0-9]/.test(p)) return "Password must contain at least one special character";
  return null;
}

export function validateAddress(address) {
  if (String(address || "").length > 400) return "Address must be at most 400 characters";
  return null;
}
