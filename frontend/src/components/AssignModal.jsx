import { useState } from "react";
import { X } from "lucide-react";

const AssignModal = ({ open, onClose, onSubmit, customers, officers, saving }) => {
  const [customerId, setCustomerId] = useState("");
  const [officerId, setOfficerId] = useState("");

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerId || !officerId) return;
    onSubmit({ customerId, officerId });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink2/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-semibold text-lg text-ink2">New Assignment</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-paper text-muted">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-ink2 block mb-1.5">Customer</label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-border text-sm focus:border-teal outline-none"
            >
              <option value="">Select a customer</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} — ₹{c.dueAmount?.toLocaleString("en-IN")} due
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-ink2 block mb-1.5">Officer</label>
            <select
              required
              value={officerId}
              onChange={(e) => setOfficerId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-border text-sm focus:border-teal outline-none"
            >
              <option value="">Select an officer</option>
              {officers.map((o) => (
                <option key={o._id} value={o._id}>
                  {o.name} ({o.assignedCustomers} active)
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-muted hover:bg-paper"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 rounded-lg text-sm font-medium bg-teal text-white hover:bg-teal-dark disabled:opacity-60"
            >
              {saving ? "Assigning…" : "Assign"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignModal;
