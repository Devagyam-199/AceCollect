// Calls the public OSRM demo routing server to get real road distance and
// driving duration for an ordered list of stops (as opposed to the
// straight-line haversine estimate used for ordering).
//
// The public demo server (router.project-osrm.org) is rate-limited and not
// intended for production load — for a real deployment, self-host OSRM or
// swap this out for Google Directions / Mapbox Directions.

const getRoadRoute = async (orderedCoords) => {
  const coordString = orderedCoords
    .map((c) => `${c.longitude},${c.latitude}`)
    .join(";");
  const url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=false`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Routing request failed with status ${response.status}`);
  }

  const data = await response.json();

  if (data.code !== "Ok" || !data.routes?.length) {
    throw new Error("No drivable route found between stops");
  }

  const route = data.routes[0];

  return {
    distanceKm: Number((route.distance / 1000).toFixed(2)),
    durationMin: Number((route.duration / 60).toFixed(0)),
    legs: route.legs.map((leg) => ({
      distanceKm: Number((leg.distance / 1000).toFixed(2)),
      durationMin: Number((leg.duration / 60).toFixed(0)),
    })),
  };
};

export default getRoadRoute;
