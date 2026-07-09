import api from "./axios";

export const login = (email, password) =>
  api.post("/auth/login", { email, password }).then((r) => r.data);

export const getProfile = () => api.get("/auth/profile").then((r) => r.data);
