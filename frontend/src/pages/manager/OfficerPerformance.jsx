import { useState } from "react";
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import TierPill from "../../components/TierPill.jsx";
import {
  LoadingState,
  EmptyState,
  ErrorBanner,
} from "../../components/States.jsx";
import { getOfficerPerformance } from "../../api/ai.js";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const OfficerPerformance = () => {
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasRun, setHasRun] = useState(false);

  const load = () => {
    setLoading(true);
    setError("");
    setHasRun(true);
    getOfficerPerformance()
      .then((res) => setPerformance(res.performance))
      .catch((err) =>
        setError(
          err?.response?.data?.message ||
            "Unable to load officer performance right now",
        ),
      )
      .finally(() => setLoading(false));
  };

  return (
    <Layout title="Officer Performance">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-muted flex items-center gap-1.5">
          <Sparkles size={13} /> AI-reviewed performance for every field
          officer, generated on demand.
        </p>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-medium px-4 py-2.5 rounded-lg transition disabled:opacity-60"
        >
          {hasRun ? (
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          ) : (
            <Sparkles size={15} />
          )}
          {hasRun ? "Refresh" : "Analyze Officers"}
        </button>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {!hasRun && !loading && (
        <div className="bg-white rounded-xl border border-border shadow-card p-10 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-teal-light text-teal-dark flex items-center justify-center">
            <Sparkles size={20} />
          </div>
          <p className="text-sm text-muted max-w-sm">
            Run an AI review across every field officer — ratings, strengths,
            improvement areas, and a manager recommendation for each.
          </p>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
          >
            <Sparkles size={15} /> Analyze Officers
          </button>
        </div>
      )}

      {loading ? (
        <LoadingState label="Analyzing officer performance…" />
      ) : hasRun && performance.length === 0 && !error ? (
        <EmptyState label="No officer performance data yet" />
      ) : (
        performance.length > 0 && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {performance.map((p) => (
              <div
                key={p.officerId}
                className="bg-white rounded-xl border border-border shadow-card p-5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-teal-light text-teal-dark flex items-center justify-center font-display font-semibold">
                      {p.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-ink2">{p.name}</p>
                      <p className="text-xs text-muted">{p.email}</p>
                    </div>
                  </div>
                  <TierPill value={p.aiReport?.rating} />
                </div>

                <div className="grid grid-cols-3 gap-3 mt-4">
                  <Metric
                    icon={UserCheck}
                    label="Assigned"
                    value={p.assignedCustomers}
                  />
                  <Metric
                    icon={CheckCircle2}
                    label="Recovered"
                    value={p.recoveredCustomers}
                  />
                  <Metric
                    icon={TrendingUp}
                    label="Recovery Rate"
                    value={`${p.recoveryRate}%`}
                  />
                </div>

                <p className="font-mono tabular text-sm text-ink2 mt-3">
                  {currency(p.recoveredAmount)}{" "}
                  <span className="text-muted font-sans text-xs">
                    collected
                  </span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-xs text-muted uppercase tracking-wide font-medium mb-1.5">
                      Strengths
                    </p>
                    <ul className="space-y-1">
                      {p.aiReport?.strengths?.map((s, i) => (
                        <li key={i} className="text-xs text-ink2 flex gap-1.5">
                          <span className="text-risk-low">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs text-muted uppercase tracking-wide font-medium mb-1.5">
                      Areas to Improve
                    </p>
                    <ul className="space-y-1">
                      {p.aiReport?.improvements?.map((s, i) => (
                        <li key={i} className="text-xs text-ink2 flex gap-1.5">
                          <span className="text-risk-medium">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-teal-light rounded-lg px-4 py-3 mt-4 flex items-start gap-2">
                  <Sparkles
                    size={13}
                    className="text-teal-dark shrink-0 mt-0.5"
                  />
                  <p className="text-xs text-teal-dark leading-relaxed">
                    {p.aiReport?.managerRecommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </Layout>
  );
};

const Metric = ({ icon: Icon, label, value }) => (
  <div className="bg-paper rounded-lg p-2.5 text-center">
    <Icon size={14} className="text-muted mx-auto mb-1" />
    <p className="font-display font-semibold text-sm text-ink2 tabular">
      {value}
    </p>
    <p className="text-[10px] text-muted">{label}</p>
  </div>
);

export default OfficerPerformance;
