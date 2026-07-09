import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import SearchInput from "../../components/SearchInput.jsx";
import Badge from "../../components/Badge.jsx";
import AssignModal from "../../components/AssignModal.jsx";
import { LoadingState, EmptyState, ErrorBanner } from "../../components/States.jsx";
import { getAssignments, assignCustomer } from "../../api/assignments.js";
import { getCustomers } from "../../api/customers.js";
import { getOfficers } from "../../api/officers.js";
import { useAuth } from "../../context/AuthContext.jsx";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const STATUS_FILTERS = ["All", "Pending", "Visited", "Recovered"];

const Assignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getAssignments(), getCustomers(), getOfficers()])
      .then(([a, c, o]) => {
        setAssignments(a.assignments);
        setCustomers(c.customers.filter((cust) => cust.status === "Pending"));
        setOfficers(o.officers);
      })
      .catch((err) => setError(err?.response?.data?.message || "Failed to load assignments"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    return assignments.filter((a) => {
      const matchesQuery =
        a.customer?.name?.toLowerCase().includes(query.toLowerCase()) ||
        a.officer?.name?.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === "All" || a.visitStatus === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [assignments, query, statusFilter]);

  const handleAssign = async ({ customerId, officerId }) => {
    setSaving(true);
    try {
      await assignCustomer({ customerId, officerId, assignedBy: user?.id });
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create assignment");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Assignments">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="w-full sm:w-72">
            <SearchInput value={query} onChange={setQuery} placeholder="Search customer or officer…" />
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

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white text-sm font-medium px-4 py-2.5 rounded-lg transition shrink-0"
        >
          <Plus size={16} /> New Assignment
        </button>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

      <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
        {loading ? (
          <LoadingState label="Loading assignments…" />
        ) : filtered.length === 0 ? (
          <EmptyState label="No assignments match your filters" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted uppercase tracking-wide border-b border-border">
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Officer</th>
                  <th className="px-5 py-3 font-medium">Amount Collected</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Assigned On</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a._id} className="border-b border-border last:border-0 hover:bg-paper/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink2">{a.customer?.name}</p>
                      <p className="text-xs text-muted font-mono">{a.customer?.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink2">{a.officer?.name}</td>
                    <td className="px-5 py-3.5 font-mono tabular text-ink2">
                      {currency(a.amountCollected)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge>{a.visitStatus}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-muted text-xs">
                      {new Date(a.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AssignModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAssign}
        customers={customers}
        officers={officers}
        saving={saving}
      />
    </Layout>
  );
};

export default Assignments;
