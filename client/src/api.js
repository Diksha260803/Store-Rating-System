// One Axios instance for the whole app. It adds the JWT token to every request.
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token expired, clear login data and go to the login page
api.interceptors.response.use(
  (response) => response,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.clear();
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

export function getError(err) {
  return err.response?.data?.message || "Cannot reach the server. Is the backend running?";
}

// Shows "4.0" or "No ratings yet"
export function showRating(value) {
  return value === null || value === undefined ? "No ratings yet" : Number(value).toFixed(1);
}
