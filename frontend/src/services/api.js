
import axios from "axios";

const api = axios.create({
  baseURL: "https://nexhire-backend.vercel.app/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nexhireToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
