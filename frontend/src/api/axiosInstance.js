import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 10000,
});

const safeMethods = ["get", "head", "options"];
const publicAuthRoutes = ["/auth/login", "/auth/register"];
let csrfToken;

export function setCsrfToken(token) {
  csrfToken = token;
}

api.interceptors.request.use((config) => {
  if (!publicAuthRoutes.includes(config.url)) {
    config.sessionCsrfToken = csrfToken;
    if (csrfToken && !safeMethods.includes(config.method)) {
      config.headers.set("X-CSRF-Token", csrfToken);
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && csrfToken &&
      error.config?.sessionCsrfToken === csrfToken) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default api;
