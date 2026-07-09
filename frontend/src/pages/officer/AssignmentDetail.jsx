import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Phone,
  MapPin,
  IndianRupee,
  Calendar,
  Sparkles,
} from "lucide-react";
import Layout from "../../components/Layout.jsx";
import Badge from "../../components/Badge.jsx";
import PriorityGauge from "../../components/PriorityGauge.jsx";
import AIInsightModal from "../../components/AIInsightModal.jsx";
import { LoadingState, ErrorBanner } from "../../components/States.jsx";
import {
  getOfficerAssignments,
  updateAssignment,
} from "../../api/assignments.js";
import { useAuth } from "../../context/AuthContext.jsx";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const AssignmentDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    visitStatus: "Pending",
    remarks: "",
    amountCollected: 0,
  });
  const [showInsight, setShowInsight] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    getOfficerAssignments(user.id)
      .then((res) => {
        const found = res.assignments.find((a) => a._id === id);
        if (!found) {
          setError("Assignment not found");
        } else {
          setAssignment(found);
          setForm({
            visitStatus: found.visitStatus,
            remarks: found.remarks || "",
            amountCollected: found.amountCollected || 0,
          });
        }
      })
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load assignment"),
      )
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess("");
    try {
      const res = await updateAssignment(id, {
        ...form,
        amountCollected: Number(form.amountCollected),
        visitedAt: new Date().toISOString(),
      });
      // The saved assignment doc doesn't come back populated, but the
      // backend also returns the updated customer separately — merge them
      // so the due amount / priority shown here reflect the new balance.
      setAssignment({ ...res.assignment, customer: res.customer });
      setForm((f) => ({ ...f, visitStatus: res.assignment.visitStatus }));
      setSuccess(res.message);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update assignment");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Assignment Details">
      <Link
        to="/officer/assignments"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink2 mb-4"
      >
        <ArrowLeft size={15} /> Back to my assignments
      </Link>

      {loading && <LoadingState label="Loading assignment…" />}
      {error && <ErrorBanner message={error} />}

      {assignment && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-xl border border-border shadow-card p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink2">
                  {assignment.customer?.name}
                </h2>
                <p className="text-sm text-muted mt-1">
                  {assignment.customer?.address}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <PriorityGauge
                  score={assignment.customer?.priorityScore || 0}
                  size={44}
                />
                <button
                  onClick={() => setShowInsight(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-dark bg-teal-light px-3 py-2 rounded-lg hover:bg-teal/20 transition"
                >
                  <Sparkles size={13} /> AI Insight
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6">
              <Detail
                icon={Phone}
                label="Phone"
                value={assignment.customer?.phone}
                mono
              />
              <Detail
                icon={MapPin}
                label="City"
                value={`${assignment.customer?.city}, ${assignment.customer?.state}`}
              />
              <Detail
                icon={IndianRupee}
                label="Remaining Balance"
                value={currency(assignment.customer?.dueAmount)}
                mono
                highlight={assignment.customer?.dueAmount > 0}
              />
              <Detail
                icon={Calendar}
                label="Days Overdue"
                value={`${assignment.customer?.daysOverdue} days`}
                mono
              />
              <Detail
                label="Total Collected So Far"
                value={currency(assignment.amountCollected)}
                mono
              />
              <Detail
                label="Payment History"
                value={assignment.customer?.paymentHistory}
                capitalize
              />
              <Detail
                label="Recommended Action"
                value={assignment.customer?.recommendedAction}
              />
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <h3 className="font-display font-semibold text-ink2 mb-4">
                Update Visit Status
              </h3>

              {success && (
                <p
                  className={`text-sm rounded-lg px-3 py-2 mb-4 ${
                    assignment.customer?.dueAmount > 0
                      ? "text-risk-medium bg-risk-mediumBg"
                      : "text-risk-low bg-risk-lowBg"
                  }`}
                >
                  {success}
                </p>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-ink2 block mb-1.5">
                    Visit status
                  </label>
                  <div className="flex gap-2">
                    {["Pending", "Visited", "Recovered"].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() =>
                          setForm((f) => ({ ...f, visitStatus: s }))
                        }
                        className={`flex-1 px-3 py-2.5 rounded-lg text-sm font-medium border transition ${
                          form.visitStatus === s
                            ? "bg-ink text-white border-ink"
                            : "bg-white text-muted border-border hover:border-ink/30"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted mt-1.5">
                    "Recovered" only sticks once the full balance is collected —
                    if money is still pending, this will be saved as "Visited"
                    instead.
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-ink2 block mb-1.5">
                    Amount collected (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.amountCollected}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        amountCollected: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-border text-sm focus:border-teal outline-none"
                  />
                  {(() => {
                    const previewRemaining =
                      (assignment.customer?.dueAmount || 0) -
                      (Number(form.amountCollected) -
                        (assignment.amountCollected || 0));
                    return (
                      <p className="text-xs text-muted mt-1.5">
                        {previewRemaining > 0
                          ? `${currency(Math.max(previewRemaining, 0))} will still be pending after this update.`
                          : "This fully clears the outstanding balance."}
                      </p>
                    );
                  })()}
                </div>

                <div>
                  <label className="text-sm font-medium text-ink2 block mb-1.5">
                    Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={form.remarks}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, remarks: e.target.value }))
                    }
                    placeholder="Notes from the field visit…"
                    className="w-full px-3 py-2.5 rounded-lg border border-border text-sm focus:border-teal outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-teal hover:bg-teal-dark text-white font-medium text-sm py-2.5 rounded-lg transition disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save update"}
                </button>
              </form>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border shadow-card p-6 h-fit">
            <h3 className="font-display font-semibold text-ink2 mb-4">
              Assignment Summary
            </h3>
            <div className="space-y-3 text-sm">
              <Row
                label="Current status"
                value={<Badge>{assignment.visitStatus}</Badge>}
              />
              <Row
                label="Assigned by"
                value={assignment.assignedBy?.name || "—"}
              />
              <Row
                label="Assigned on"
                value={new Date(assignment.createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  },
                )}
              />
              {assignment.visitedAt && (
                <Row
                  label="Last visited"
                  value={new Date(assignment.visitedAt).toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    },
                  )}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <AIInsightModal
        open={showInsight}
        onClose={() => setShowInsight(false)}
        customer={assignment?.customer}
      />
    </Layout>
  );
};

const Detail = ({ icon: Icon, label, value, mono, capitalize, highlight }) => (
  <div>
    <p className="text-xs text-muted flex items-center gap-1.5 mb-1">
      {Icon && <Icon size={12} />} {label}
    </p>
    <p
      className={`text-sm font-medium ${mono ? "font-mono tabular" : ""} ${capitalize ? "capitalize" : ""} ${
        highlight ? "text-risk-medium" : "text-ink2"
      }`}
    >
      {value}
    </p>
  </div>
);

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between">
    <span className="text-muted">{label}</span>
    <span className="text-ink2 font-medium">{value}</span>
  </div>
);

export default AssignmentDetail;
