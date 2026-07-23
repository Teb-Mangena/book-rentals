import { create } from "axios";

const API_URL = "book-rentals-production.up.railway.app/api";

const api = create({
  baseURL: API_URL,
  withCredentials: true,
});

export default api;
