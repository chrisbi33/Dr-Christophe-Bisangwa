import axios from "axios";

const toMessage = (value, fallback = "Request failed. Please try again.") => {
  if (value == null) return fallback;
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.message || fallback;
  if (typeof value === "object") {
    if (typeof value.message === "string") return value.message;
    if (typeof value.error === "string") return value.error;
    if (typeof value.msg === "string") return value.msg;
    try {
      const j = JSON.stringify(value);
      if (j && j !== "{}") return j;
    } catch { /* ignore */ }
    return fallback;
  }
  return String(value);
};

const api = axios.create({
  baseURL: "https://sicpcharity-backend.onrender.com/api",
  headers: { "Content-Type": "application/json" },
  timeout: 60000,
});

// Attach JWT Token to all requests (if it exists in localStorage)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sicp_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const data = error?.response?.data;
    const message = toMessage(
      data?.message || data?.error || data?.msg || data || error?.message,
      "Request failed. Please try again."
    );
    
    // Optional: Auto-logout if token is invalid/expired (401)
    if (error?.response?.status === 401 && localStorage.getItem("sicp_admin_token")) {
      localStorage.removeItem("sicp_admin_token");
      window.location.href = "/login"; // Force redirect to login
    }

    const normalized = new Error(message);
    normalized.status = error?.response?.status;
    normalized.data = data;
    return Promise.reject(normalized);
  }
);

export { toMessage };
export default api;