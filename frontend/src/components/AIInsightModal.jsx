import { useState } from "react";
import { X, Sparkles, RefreshCw } from "lucide-react";
import TierPill from "./TierPill.jsx";
import { LoadingState, ErrorBanner } from "./States.jsx";
import { getCustomerInsight } from "../api/ai.js";

const AIInsightModal = ({ open, onClose, customer }) => {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    if (!customer?._id) return;
    setLoading(true);
    setError("");
    setInsight(null);
    getCustomerInsight(customer._id)
      .then((res) => setInsight(res))
      .catch((err) =>
        setError(
          err?.response?.data?.message ||
            "Unable to generate AI insight right now",
        ),
      )
      .finally(() => setLoading(false));
  };

  const handleClose = () => {
    setInsight(null);
    setError("");
    onClose();
  };

  if (!open) return null;

  const chance = insight?.aiInsight?.recoveryChance ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink2/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-light text-teal-dark flex items-center justify-center">
              <Sparkles size={15} />
            </div>
            <div>
              <h2 className="font-display font-semibold text-ink2 leading-tight">
                AI Recovery Insight
              </h2>
              <p className="text-xs text-muted">{customer?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {insight && (
              <button
                onClick={load}
                disabled={loading}
                className="p-2 rounded-lg hover:bg-paper text-muted disabled:opacity-50"
                title="Regenerate"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            )}
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-paper text-muted"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {!insight && !loading && !error && (
            <div className="flex flex-col items-center text-center gap-3 py-6">
              <div className="w-12 h-12 rounded-full bg-teal-light text-teal-dark flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <p className="text-sm text-muted max-w-xs">
                Generate an AI recovery-chance estimate and recommended action
                for{" "}
                <span className="font-medium text-ink2">{customer?.name}</span>.
              </p>
              <button
                onClick={load}
                className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
              >
                <Sparkles size={15} /> Generate Insight
              </button>
            </div>
          )}

          {loading && <LoadingState label="Generating AI insight…" />}
          {error && <ErrorBanner message={error} />}

          {insight && !loading && !error && (
            <div className="space-y-5">
              <div className="flex items-center gap-5">
                <div className="relative w-20 h-20 shrink-0">
                  <svg width="80" height="80" className="-rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      stroke="#E4F1F0"
                      strokeWidth="7"
                      fill="none"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      stroke="#1F6F6B"
                      strokeWidth="7"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 34}
                      strokeDashoffset={
                        2 * Math.PI * 34 * (1 - Math.min(chance, 100) / 100)
                      }
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center font-display font-semibold text-lg text-teal-dark tabular">
                    {chance}%
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted mb-1">
                    Estimated recovery chance
                  </p>
                  <div className="flex gap-1.5 flex-wrap">
                    <TierPill value={insight.aiInsight?.priority} />
                    <TierPill value={insight.aiInsight?.risk} />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted uppercase tracking-wide font-medium mb-1">
                  Summary
                </p>
                <p className="text-sm text-ink2 leading-relaxed">
                  {insight.aiInsight?.summary}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted uppercase tracking-wide font-medium mb-1">
                  Why
                </p>
                <p className="text-sm text-ink2 leading-relaxed">
                  {insight.aiInsight?.why}
                </p>
              </div>

              <div className="bg-teal-light rounded-lg px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-medium text-teal-dark">
                  Recommended action
                </span>
                <span className="text-sm font-semibold text-teal-dark">
                  {insight.aiInsight?.recommendation}
                </span>
              </div>

              <p className="text-[11px] text-muted flex items-center gap-1.5 pt-1">
                <Sparkles size={11} /> Generated by AI — use as a supporting
                signal alongside your judgment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIInsightModal;
