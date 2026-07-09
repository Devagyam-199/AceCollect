import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, MapPin } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import SearchInput from "../../components/SearchInput.jsx";
import Badge from "../../components/Badge.jsx";
import PriorityGauge from "../../components/PriorityGauge.jsx";
import { LoadingState, EmptyState, ErrorBanner } from "../../components/States.jsx";
import { getOfficerAssignments } from "../../api/assignments.js";
import { useAuth } from "../../context/AuthContext.jsx";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const STATUS_FILTERS = ["All", "Pending", "Visited", "Recovered"];

const MyAssignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    if (!user?.id) return;
    getOfficerAssignments(user.id)
      .then((res) => setAssignments(res.assignments))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load your assignments"))
      .finally(() => setLoading(false));
  }, [user]);

  const filtered = useMemo(() => {
    return assignments
      .filter((a) => {
        const matchesQuery = a.customer?.name?.toLowerCase().includes(query.toLowerCase());
        const matchesStatus = statusFilter === "All" || a.visitStatus === statusFilter;
        return matchesQuery && matchesStatus;
      })
      .sort((a, b) => (b.customer?.priorityScore || 0) - (a.customer?.priorityScore || 0));
  }, [assignments, query, statusFilter]);

  return (
    <Layout title="My Assignments">
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="w-full sm:w-72">
          <SearchInput value={query} onChange={setQuery} placeholder="Search customer…" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition ${
                statusFilter === s
                  ? "bg-ink text-white"
                  : "bg-white text-muted border border-border hover:border-ink/30"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

      {loading ? (
        <LoadingState label="Loading your assignments…" />
      ) : filtered.length === 0 ? (
        <EmptyState label="No assignments match your filters" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((a) => (
            <Link
              key={a._id}
              to={`/officer/assignments/${a._id}`}
              className="bg-white rounded-xl border border-border shadow-card p-5 hover:border-teal/40 transition group"
            >
              <div className="flex items-start justify-between">
                <PriorityGauge score={a.customer?.priorityScore || 0} size={38} />
                <ChevronRight size={16} className="text-muted group-hover:text-teal transition mt-1" />
              </div>

              <p className="font-medium text-ink2 mt-3">{a.customer?.name}</p>
              <p className="text-xs text-muted flex items-center gap-1 mt-1">
                <MapPin size={12} /> {a.customer?.city}, {a.customer?.state}
              </p>

              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <span className="font-mono tabular text-sm font-medium text-ink2">
                  {currency(a.customer?.dueAmount)}
                </span>
                <Badge>{a.visitStatus}</Badge>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default MyAssignments;
