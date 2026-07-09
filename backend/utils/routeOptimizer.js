// Simple nearest-neighbor TSP heuristic. Optimal TSP is expensive to compute
// exactly, but for a field officer's daily list (a handful to a few dozen
// stops) nearest-neighbor gets a route that's close to optimal and is
// instant to calculate.

const toRad = (deg) => (deg * Math.PI) / 180;

// Great-circle distance between two { latitude, longitude } points, in km.
export const haversineKm = (a, b) => {
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
};

// Orders `stops` starting from `start`, always hopping to the nearest
// not-yet-visited stop. Each returned stop carries `distanceFromPrevKm`
// (straight-line estimate — overwritten with real road distance later if
// the OSRM lookup succeeds).
export const nearestNeighborOrder = (start, stops) => {
  const remaining = [...stops];
  const ordered = [];
  let current = start;

  while (remaining.length) {
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    remaining.forEach((stop, i) => {
      const distance = haversineKm(current, stop);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = i;
      }
    });

    const [next] = remaining.splice(nearestIndex, 1);
    ordered.push({
      ...next,
      distanceFromPrevKm: Number(nearestDistance.toFixed(2)),
    });
    current = next;
  }

  return ordered;
};
