import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Navigation,
  MapPin,
  Clock,
  Route as RouteIcon,
  LocateFixed,
  Phone,
  ExternalLink,
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import PriorityGauge from "../../components/PriorityGauge.jsx";
import Badge from "../../components/Badge.jsx";
import {
  LoadingState,
  EmptyState,
  ErrorBanner,
} from "../../components/States.jsx";
import { generateMyRoute } from "../../api/routes.js";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const RoutePlanner = () => {
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useLiveLocation, setUseLiveLocation] = useState(true);
  const [locating, setLocating] = useState(false);

  const run = () => {
    setError("");
    setRoute(null);

    if (!useLiveLocation || !navigator.geolocation) {
      generate(null);
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        generate({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      () => {
        // Permission denied or unavailable — fall back to routing from the
        // first assignment instead of blocking the officer entirely.
        setLocating(false);
        generate(null);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const generate = (coords) => {
    setLoading(true);
    generateMyRoute(coords)
      .then((res) => setRoute(res))
      .catch((err) =>
        setError(
          err?.response?.data?.message ||
            "Unable to generate a route right now",
        ),
      )
      .finally(() => setLoading(false));
  };

  const busy = loading || locating;

  return (
    <Layout title="Route Planner">
      <div className="bg-white rounded-xl border border-border shadow-card p-5 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-light text-teal-dark flex items-center justify-center shrink-0">
              <RouteIcon size={18} />
            </div>
            <div>
              <p className="font-medium text-ink2">
                Optimize today's visiting order
              </p>
              <p className="text-xs text-muted mt-0.5 max-w-md">
                Orders every open assignment into the shortest route, then hands
                you a turn-by-turn link in Google Maps.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={useLiveLocation}
                onChange={(e) => setUseLiveLocation(e.target.checked)}
                className="rounded border-border accent-teal"
              />
              <LocateFixed size={13} /> Start from my location
            </label>

            <button
              onClick={run}
              disabled={busy}
              className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-medium px-4 py-2.5 rounded-lg transition disabled:opacity-60"
            >
              <Navigation size={15} />
              {locating
                ? "Locating…"
                : loading
                  ? "Optimizing…"
                  : "Generate Route"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {busy && (
        <LoadingState
          label={
            locating
              ? "Getting your location…"
              : "Calculating the shortest route…"
          }
        />
      )}

      {!busy && route && route.stops?.length === 0 && (
        <EmptyState
          label={route.message || "No open assignments to route right now"}
        />
      )}

      {!busy && route && route.stops?.length > 0 && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <SummaryCard icon={MapPin} label="Stops" value={route.stopCount} />
            <SummaryCard
              icon={RouteIcon}
              label="Total Distance"
              value={`${route.totalDistanceKm} km`}
            />
            <SummaryCard
              icon={Clock}
              label="Est. Drive Time"
              value={
                route.totalDurationMin != null
                  ? `${route.totalDurationMin} min`
                  : "—"
              }
            />
            <a
              href={route.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-teal hover:bg-teal-dark text-white rounded-xl border border-teal-dark shadow-card p-4 flex flex-col justify-between transition"
            >
              <ExternalLink size={16} />
              <span className="text-sm font-medium mt-2">
                Open in Google Maps
              </span>
            </a>
          </div>

          {route.skipped?.length > 0 && (
            <div className="bg-risk-mediumBg text-risk-medium text-xs rounded-lg px-4 py-3">
              Couldn't locate {route.skipped.length}{" "}
              {route.skipped.length === 1 ? "customer" : "customers"} on the
              map: {route.skipped.map((s) => s.name).join(", ")}. Double-check
              their address details.
            </div>
          )}

          <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
            <div className="divide-y divide-border">
              {route.stops.map((stop) => (
                <div
                  key={stop.assignmentId}
                  className="flex items-start gap-4 p-5"
                >
                  <div className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center text-sm font-display font-semibold shrink-0">
                    {stop.sequence}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/officer/assignments/${stop.assignmentId}`}
                          className="font-medium text-ink2 hover:text-teal-dark transition"
                        >
                          {stop.name}
                        </Link>
                        <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                          <MapPin size={11} /> {stop.address}, {stop.city}
                        </p>
                      </div>
                      <PriorityGauge
                        score={stop.priorityScore || 0}
                        size={30}
                        showLabel={false}
                      />
                    </div>

                    <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-muted">
                      <span className="font-mono tabular text-ink2 font-medium">
                        {currency(stop.dueAmount)}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Phone size={11} /> {stop.phone}
                      </span>
                      <span>
                        {stop.distanceFromPrevKm} km from{" "}
                        {stop.sequence === 1 ? "start" : "previous stop"}
                      </span>
                      <Badge>{stop.visitStatus}</Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!busy && !route && (
        <div className="bg-white rounded-xl border border-border shadow-card p-10 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-teal-light text-teal-dark flex items-center justify-center">
            <RouteIcon size={20} />
          </div>
          <p className="text-sm text-muted max-w-sm">
            Generate a route to see your open assignments ordered for minimum
            travel time.
          </p>
        </div>
      )}
    </Layout>
  );
};

const SummaryCard = ({ icon: Icon, label, value }) => (
  <div className="bg-white rounded-xl border border-border shadow-card p-4">
    <Icon size={16} className="text-teal-dark" />
    <p className="font-display font-semibold text-lg text-ink2 tabular mt-2">
      {value}
    </p>
    <p className="text-xs text-muted">{label}</p>
  </div>
);

export default RoutePlanner;
