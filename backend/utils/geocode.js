// Geocodes a customer's address using OpenStreetMap's free Nominatim service.
// No API key required, but it's rate-limited (~1 req/sec) and asks for a
// descriptive User-Agent — fine for on-demand route generation with a handful
// of stops per officer per day. Swap in Google Geocoding / Mapbox for
// higher-volume production use.
//
// Falls back through progressively broader queries, since a made-up or
// slightly-off street address often won't match, but the city/state/pincode
// almost always will — good enough to place a customer on the map even if
// the pin isn't pinpoint-accurate.

const NOMINATIM_HEADERS = {
  "User-Agent":
    "AceCollect-RoutePlanner/1.0 (collection recovery route optimizer)",
};

const tryGeocode = async (query) => {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;

  const response = await fetch(url, { headers: NOMINATIM_HEADERS });

  if (!response.ok) {
    throw new Error(`Geocoding request failed with status ${response.status}`);
  }

  const results = await response.json();

  if (!results.length) {
    return null;
  }

  return {
    latitude: parseFloat(results[0].lat),
    longitude: parseFloat(results[0].lon),
  };
};

const geocodeAddress = async (customer) => {
  // Tier 1: full street address — most accurate if it matches.
  // Tier 2: city + state + pincode — usually matches even for made-up streets.
  // Tier 3: city + state — coarse fallback, still enough to route reasonably.
  const attempts = [
    `${customer.address}, ${customer.city}, ${customer.state} ${customer.pincode}`,
    `${customer.city}, ${customer.state} ${customer.pincode}`,
    `${customer.city}, ${customer.state}`,
  ];

  for (const query of attempts) {
    const result = await tryGeocode(query);
    if (result) return result;
    // Respect Nominatim's ~1 req/sec fair-use limit between fallback attempts.
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  return null;
};

export default geocodeAddress;
