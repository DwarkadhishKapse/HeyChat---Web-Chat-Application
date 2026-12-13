import axios from "axios";

export const serverUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");
const api = axios.create({ baseURL: serverUrl + "/api", timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  const token = localStorage.getItem("token");
  if (token && error.response?.status === 401 && error.config?.headers?.Authorization === "Bearer " + token) {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("heychat:session-expired"));
  }
  return Promise.reject(error);
});

export default api;
