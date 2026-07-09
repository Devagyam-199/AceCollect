import api from "./axios";

export const getOfficers = () => api.get("/officers").then((r) => r.data);

export const getOfficerById = (id) =>
  api.get(`/officers/${id}`).then((r) => r.data);

export const updateOfficer = (id, payload) =>
  api.put(`/officers/${id}`, payload).then((r) => r.data);
