import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  IndianRupee,
  Clock,
  Route,
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import StatCard from "../../components/StatCard.jsx";
import PriorityGauge from "../../components/PriorityGauge.jsx";
import Badge from "../../components/Badge.jsx";
import {
  LoadingState,
  EmptyState,
  ErrorBanner,
} from "../../components/States.jsx";
import { getOfficerAssignments } from "../../api/assignments.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { Link } from "react-router-dom";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const OfficerDashboard = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    getOfficerAssignments(user.id)
      .then((res) => setAssignments(res.assignments))
      .catch((err) =>
        setError(
          err?.response?.data?.message || "Failed to load your assignments",
        ),
      )
      .finally(() => setLoading(false));
  }, [user]);

  const stats = useMemo(() => {
    const pending = assignments.filter(
      (a) => a.visitStatus === "Pending",
    ).length;
    const recovered = assignments.filter(
      (a) => a.visitStatus === "Recovered",
    ).length;
    const collected = assignments.reduce(
      (sum, a) => sum + (a.amountCollected || 0),
      0,
    );
    return { pending, recovered, collected, total: assignments.length };
  }, [assignments]);

  const priorityQueue = useMemo(
    () =>
      [...assignments]
        .filter((a) => a.visitStatus !== "Recovered")
        .sort(
          (a, b) =>
            (b.customer?.priorityScore || 0) - (a.customer?.priorityScore || 0),
        )
        .slice(0, 5),
    [assignments],
  );

  return (
    <Layout title="My Dashboard">
      {loading && <LoadingState label="Loading your queue…" />}
      {error && <ErrorBanner message={error} />}

      {!loading && !error && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Total Assigned"
              value={stats.total}
              icon={ClipboardList}
              accent="teal"
            />
            <StatCard
              label="Pending Visits"
              value={stats.pending}
              icon={Clock}
              accent="amber"
            />
            <StatCard
              label="Recovered"
              value={stats.recovered}
              icon={CheckCircle2}
              accent="green"
            />
            <StatCard
              label="Amount Collected"
              value={currency(stats.collected)}
              icon={IndianRupee}
              accent="green"
            />
          </div>

          <Link
            to="/officer/route-planner"
            className="flex items-center justify-between bg-ink text-white rounded-xl p-5 hover:bg-ink-light transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-teal flex items-center justify-center shrink-0">
                <Route size={18} />
              </div>
              <div>
                <p className="font-medium">Plan today's route</p>
                <p className="text-xs text-white/50">
                  Order every open assignment for minimum travel time
                </p>
              </div>
            </div>
            <span className="text-sm font-medium text-teal">Generate →</span>
          </Link>

          <div className="bg-white rounded-xl border border-border shadow-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-ink2">
                Today's Priority Queue
              </h2>
              <Link
                to="/officer/assignments"
                className="text-sm text-teal font-medium hover:underline"
              >
                View all
              </Link>
            </div>

            {priorityQueue.length === 0 ? (
              <EmptyState label="No pending visits — you're all caught up" />
            ) : (
              <div className="divide-y divide-border">
                {priorityQueue.map((a) => (
                  <Link
                    key={a._id}
                    to={`/officer/assignments/${a._id}`}
                    className="flex items-center justify-between py-3.5 hover:bg-paper/60 -mx-2 px-2 rounded-lg transition"
                  >
                    <div className="flex items-center gap-3">
                      <PriorityGauge
                        score={a.customer?.priorityScore || 0}
                        size={34}
                        showLabel={false}
                      />
                      <div>
                        <p className="font-medium text-ink2 text-sm">
                          {a.customer?.name}
                        </p>
                        <p className="text-xs text-muted">
                          {a.customer?.city} · Due{" "}
                          {currency(a.customer?.dueAmount)}
                        </p>
                      </div>
                    </div>
                    <Badge>{a.visitStatus}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default OfficerDashboard;
