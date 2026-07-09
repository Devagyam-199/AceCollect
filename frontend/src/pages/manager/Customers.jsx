import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Sparkles,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  RefreshCw,
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import SearchInput from "../../components/SearchInput.jsx";
import Badge from "../../components/Badge.jsx";
import PriorityGauge from "../../components/PriorityGauge.jsx";
import CustomerFormModal from "../../components/CustomerFormModal.jsx";
import AIInsightModal from "../../components/AIInsightModal.jsx";
import {
  LoadingState,
  EmptyState,
  ErrorBanner,
} from "../../components/States.jsx";
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "../../api/customers.js";
import { generatePriority } from "../../api/misc.js";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const STATUS_FILTERS = ["All", "Pending", "Assigned", "Recovered"];

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [insightCustomer, setInsightCustomer] = useState(null);
  const [sortField, setSortField] = useState(null); // "dueAmount" | "daysOverdue" | "priorityScore"
  const [sortDir, setSortDir] = useState("desc"); // "asc" | "desc"

  const load = () => {
    setLoading(true);
    getCustomers()
      .then((res) => setCustomers(res.customers))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load customers"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    const matches = customers.filter((c) => {
      const matchesQuery =
        c.name?.toLowerCase().includes(query.toLowerCase()) ||
        c.phone?.includes(query) ||
        c.city?.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === "All" || c.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    if (!sortField) return matches;

    const sorted = [...matches].sort(
      (a, b) => (a[sortField] || 0) - (b[sortField] || 0),
    );
    return sortDir === "asc" ? sorted : sorted.reverse();
  }, [customers, query, statusFilter, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("desc");
    } else if (sortDir === "desc") {
      setSortDir("asc");
    } else {
      setSortField(null);
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field)
      return <ArrowUpDown size={12} className="text-muted/50" />;
    return sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
  };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await updateCustomer(editing._id, payload);
      } else {
        await createCustomer(payload);
      }
      setModalOpen(false);
      setEditing(null);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save customer");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this customer record? This cannot be undone."))
      return;
    try {
      await deleteCustomer(id);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to delete customer");
    }
  };

  const handleRecalculatePriority = async () => {
    setRecalculating(true);
    setError("");
    try {
      await generatePriority();
      load();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to recalculate priority",
      );
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <Layout title="Customers">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="w-full sm:w-72">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search name, phone, city…"
            />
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

        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleRecalculatePriority}
            disabled={recalculating}
            className="inline-flex items-center gap-2 bg-white border border-border hover:border-teal/40 text-sm font-medium text-ink2 px-4 py-2.5 rounded-lg transition disabled:opacity-60"
            title="Recompute priority score for every customer"
          >
            <RefreshCw
              size={15}
              className={recalculating ? "animate-spin" : ""}
            />
            {recalculating ? "Recalculating…" : "Recalculate Priority"}
          </button>

          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-medium px-4 py-2.5 rounded-lg transition shrink-0"
          >
            <Plus size={16} /> Add Customer
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
        {loading ? (
          <LoadingState label="Loading customers…" />
        ) : filtered.length === 0 ? (
          <EmptyState label="No customers match your filters" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted uppercase tracking-wide border-b border-border">
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Location</th>
                  <th className="px-5 py-3 font-medium">
                    <button
                      onClick={() => toggleSort("dueAmount")}
                      className="flex items-center gap-1 hover:text-ink2 transition"
                    >
                      Due Amount <SortIcon field="dueAmount" />
                    </button>
                  </th>
                  <th className="px-5 py-3 font-medium">
                    <button
                      onClick={() => toggleSort("daysOverdue")}
                      className="flex items-center gap-1 hover:text-ink2 transition"
                    >
                      Days Overdue <SortIcon field="daysOverdue" />
                    </button>
                  </th>
                  <th className="px-5 py-3 font-medium">
                    <button
                      onClick={() => toggleSort("priorityScore")}
                      className="flex items-center gap-1 hover:text-ink2 transition"
                    >
                      Priority <SortIcon field="priorityScore" />
                    </button>
                  </th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c._id}
                    className="border-b border-border last:border-0 hover:bg-paper/60"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink2">{c.name}</p>
                      <p className="text-xs text-muted font-mono">{c.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-muted">
                      <span className="inline-flex items-center gap-1 text-xs">
                        <MapPin size={12} /> {c.city}, {c.state}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular text-ink2">
                      {currency(c.dueAmount)}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular text-muted">
                      {c.daysOverdue}d
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityGauge
                        score={c.priorityScore || 0}
                        size={32}
                        showLabel={false}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge>{c.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setInsightCustomer(c)}
                          className="p-2 rounded-lg hover:bg-teal-light text-muted hover:text-teal-dark"
                          title="AI Recovery Insight"
                        >
                          <Sparkles size={15} />
                        </button>
                        <button
                          onClick={() => {
                            setEditing(c);
                            setModalOpen(true);
                          }}
                          className="p-2 rounded-lg hover:bg-paper text-muted hover:text-ink2"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(c._id)}
                          className="p-2 rounded-lg hover:bg-risk-highBg text-muted hover:text-risk-high"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CustomerFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
        initial={editing}
        saving={saving}
      />

      <AIInsightModal
        open={!!insightCustomer}
        onClose={() => setInsightCustomer(null)}
        customer={insightCustomer}
      />
    </Layout>
  );
};

export default Customers;
