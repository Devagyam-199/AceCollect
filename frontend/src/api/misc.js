import api from "./axios";

export const generatePriority = () =>
  api.post("/priority/generate").then((r) => r.data);

export const getHighPriorityCustomers = () =>
  api.get("/priority/high").then((r) => r.data);

export const getDashboard = () => api.get("/dashboard").then((r) => r.data);

export const getReports = () => api.get("/reports").then((r) => r.data);
