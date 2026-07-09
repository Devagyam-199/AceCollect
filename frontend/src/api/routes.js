import api from "./axios.js";

// Generates the officer's optimized route. Pass the officer's live GPS
// coordinates when available (browser geolocation) — the backend falls back
// to starting from the first assignment if omitted.
export const generateMyRoute = (coords) => {
  const params = coords ? { lat: coords.latitude, lng: coords.longitude } : {};
  return api.get("/routes/my-route", { params }).then((r) => r.data);
};
