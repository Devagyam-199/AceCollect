import api from "./axios";

// AI Recovery Insights — per-customer
export const getCustomerInsight = (customerId) =>
  api.post(`/ai/customer-insight/${customerId}`).then((r) => r.data);

// AI Manager Assistant — portfolio-wide summary
export const getAISummary = () => api.get("/ai/summary").then((r) => r.data);

// AI Officer Performance
// NOTE: ai.routes.js only exposes customer-insight and summary today.
// These two calls assume officer.routes.js is extended with matching
// GET /api/officers/performance and GET /api/officers/performance/:id
// routes wired to getOfficerPerformance / getOfficerPerformanceById in
// officer.controller.js — update the paths below if you wire them up
// differently.
export const getOfficerPerformance = () =>
  api.get("/officers/performance").then((r) => r.data);

export const getOfficerPerformanceById = (id) =>
  api.get(`/officers/performance/${id}`).then((r) => r.data);
