import { useEffect, useMemo, useState } from "react";
import { Phone, Mail, ToggleLeft, ToggleRight } from "lucide-react";
import Layout from "../../components/Layout.jsx";
import SearchInput from "../../components/SearchInput.jsx";
import { LoadingState, EmptyState, ErrorBanner } from "../../components/States.jsx";
import { getOfficers, updateOfficer } from "../../api/officers.js";

const Officers = () => {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = () => {
    setLoading(true);
    getOfficers()
      .then((res) => setOfficers(res.officers))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load officers"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(
    () =>
      officers.filter(
        (o) =>
          o.name?.toLowerCase().includes(query.toLowerCase()) ||
          o.email?.toLowerCase().includes(query.toLowerCase()),
      ),
    [officers, query],
  );

  const toggleAvailability = async (officer) => {
    try {
      await updateOfficer(officer._id, { isAvailable: !officer.isAvailable });
      load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update officer");
    }
  };

  return (
    <Layout title="Officers">
      <div className="mb-5 w-full sm:w-72">
        <SearchInput value={query} onChange={setQuery} placeholder="Search officers…" />
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

      {loading ? (
        <LoadingState label="Loading officers…" />
      ) : filtered.length === 0 ? (
        <EmptyState label="No officers found" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((o) => (
            <div key={o._id} className="bg-white rounded-xl border border-border shadow-card p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-teal-light text-teal-dark flex items-center justify-center font-display font-semibold">
                    {o.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-ink2">{o.name}</p>
                    <p className="text-xs text-muted capitalize">{o.role}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleAvailability(o)}
                  title={o.isAvailable ? "Mark unavailable" : "Mark available"}
                  className={o.isAvailable ? "text-teal" : "text-muted"}
                >
                  {o.isAvailable ? <ToggleRight size={26} /> : <ToggleLeft size={26} />}
                </button>
              </div>

              <div className="mt-4 space-y-1.5 text-sm text-muted">
                <p className="flex items-center gap-2">
                  <Mail size={13} /> {o.email}
                </p>
                {o.phone && (
                  <p className="flex items-center gap-2 font-mono">
                    <Phone size={13} /> {o.phone}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <span className="text-xs text-muted">Assigned Customers</span>
                <span className="font-display font-semibold text-ink2 tabular">
                  {o.assignedCustomers}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default Officers;
