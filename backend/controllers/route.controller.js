import Assignment from "../models/assignment.model.js";
import geocodeAddress from "../utils/geocode.js";
import { nearestNeighborOrder } from "../utils/routeOptimizer.js";
import getRoadRoute from "../services/osrm.service.js";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /api/routes/my-route?lat=&lng=
// Builds an optimized visiting order across the logged-in officer's open
// assignments (Pending / Visited, i.e. not yet Recovered), so the officer
// can cover every remaining client in minimum travel time.
export const generateMyRoute = async (req, res) => {
  try {
    if (req.user.role !== "officer") {
      return res.status(403).json({
        success: false,
        message: "Only officers can generate a route",
      });
    }

    const officerId = req.user.id;

    const assignments = await Assignment.find({
      officer: officerId,
      visitStatus: { $ne: "Recovered" },
    }).populate("customer");

    const validAssignments = assignments.filter((a) => a.customer);

    if (validAssignments.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No pending customers to route",
        stops: [],
      });
    }

    // Geocode any customer missing coordinates, and cache the result on the
    // customer document so we don't hit the geocoder again next time. A
    // small delay between customers keeps us under Nominatim's ~1 req/sec
    // fair-use limit (geocodeAddress may itself make a few fallback calls).
    for (const assignment of validAssignments) {
      const customer = assignment.customer;
      if (customer.latitude == null || customer.longitude == null) {
        try {
          const coords = await geocodeAddress(customer);
          if (coords) {
            customer.latitude = coords.latitude;
            customer.longitude = coords.longitude;
            await customer.save();
          } else {
            console.error(
              `Geocoding found no match at all for customer ${customer._id} (${customer.name}): "${customer.address}, ${customer.city}, ${customer.state} ${customer.pincode}"`,
            );
          }
        } catch (err) {
          console.error(
            `Geocoding failed for customer ${customer._id} (${customer.name}):`,
            err.message,
          );
        }
        await wait(1000);
      }
    }

    const routable = validAssignments.filter(
      (a) => a.customer.latitude != null && a.customer.longitude != null,
    );
    const skipped = validAssignments
      .filter(
        (a) => a.customer.latitude == null || a.customer.longitude == null,
      )
      .map((a) => ({ id: a.customer._id, name: a.customer.name }));

    if (routable.length === 0) {
      return res.status(200).json({
        success: true,
        message:
          "Could not locate any assigned customers on the map — check the backend terminal for geocoding errors, and confirm customer city/state/pincode are real values.",
        stops: [],
        skipped,
      });
    }

    // Starting point: the officer's live GPS if supplied, else the first
    // assignment's location (route is then ordered from there).
    const { lat, lng } = req.query;
    const start =
      lat && lng
        ? { latitude: parseFloat(lat), longitude: parseFloat(lng) }
        : {
            latitude: routable[0].customer.latitude,
            longitude: routable[0].customer.longitude,
          };

    const stopsInput = routable.map((a) => ({
      assignmentId: a._id,
      customerId: a.customer._id,
      name: a.customer.name,
      address: a.customer.address,
      city: a.customer.city,
      phone: a.customer.phone,
      dueAmount: a.customer.dueAmount,
      priorityScore: a.customer.priorityScore,
      visitStatus: a.visitStatus,
      latitude: a.customer.latitude,
      longitude: a.customer.longitude,
    }));

    const ordered = nearestNeighborOrder(start, stopsInput);

    let totalDistanceKm = ordered.reduce(
      (sum, s) => sum + s.distanceFromPrevKm,
      0,
    );
    let totalDurationMin = null;
    let routingSource = "straight-line estimate";

    // Try to enrich with real road distance/duration. If the routing
    // service is unreachable, we keep the straight-line estimate above.
    try {
      const coordsForRoute = [start, ...ordered].map((c) => ({
        latitude: c.latitude,
        longitude: c.longitude,
      }));
      const roadRoute = await getRoadRoute(coordsForRoute);

      totalDistanceKm = roadRoute.distanceKm;
      totalDurationMin = roadRoute.durationMin;
      routingSource = "road route (OSRM)";

      roadRoute.legs.forEach((leg, i) => {
        if (ordered[i]) ordered[i].distanceFromPrevKm = leg.distanceKm;
      });
    } catch (err) {
      console.error(
        "OSRM routing failed, using straight-line estimate:",
        err.message,
      );
    }

    // Deep link so the officer can launch turn-by-turn navigation in Google
    // Maps with every stop pre-loaded, in the optimized order.
    const points = [start, ...ordered].map(
      (p) => `${p.latitude},${p.longitude}`,
    );
    const origin = points[0];
    const destination = points[points.length - 1];
    const waypoints = points.slice(1, -1).join("|");

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
      waypoints ? `&waypoints=${waypoints}` : ""
    }&travelmode=driving`;

    res.status(200).json({
      success: true,
      stopCount: ordered.length,
      totalDistanceKm,
      totalDurationMin,
      routingSource,
      googleMapsUrl,
      stops: ordered.map((s, i) => ({ sequence: i + 1, ...s })),
      skipped,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
