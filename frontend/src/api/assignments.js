import api from "./axios";

export const assignCustomer = (payload) =>
  api.post("/assignments/assign", payload).then((r) => r.data);

export const getAssignments = () =>
  api.get("/assignments").then((r) => r.data);

export const getOfficerAssignments = (officerId) =>
  api.get(`/assignments/officer/${officerId}`).then((r) => r.data);

export const updateAssignment = (id, payload) =>
  api.put(`/assignments/${id}`, payload).then((r) => r.data);
