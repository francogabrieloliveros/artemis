import axios from "axios";

export const baseURL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export const api = axios.create({
  baseURL,
  withCredentials: true,
});
