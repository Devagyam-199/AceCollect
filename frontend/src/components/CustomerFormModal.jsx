import { useState, useEffect } from "react";
import { X } from "lucide-react";

const empty = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  dueAmount: "",
  daysOverdue: "",
  paymentHistory: "average",
  previousContactAttempts: 0,
};

const CustomerFormModal = ({ open, onClose, onSubmit, initial, saving }) => {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    setForm(initial ? { ...empty, ...initial } : empty);
  }, [initial, open]);

  if (!open) return null;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      dueAmount: Number(form.dueAmount),
      daysOverdue: Number(form.daysOverdue),
      previousContactAttempts: Number(form.previousContactAttempts),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink2/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-white">
          <h2 className="font-display font-semibold text-lg text-ink2">
            {initial ? "Edit Customer" : "Add Customer"}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-paper text-muted">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name" value={form.name} onChange={set("name")} required />
          <Field label="Phone" value={form.phone} onChange={set("phone")} required />
          <Field label="Email" value={form.email} onChange={set("email")} type="email" />
          <Field label="Pincode" value={form.pincode} onChange={set("pincode")} required />
          <Field
            label="Address"
            value={form.address}
            onChange={set("address")}
            required
            className="sm:col-span-2"
          />
          <Field label="City" value={form.city} onChange={set("city")} required />
          <Field label="State" value={form.state} onChange={set("state")} required />
          <Field label="Due amount (₹)" value={form.dueAmount} onChange={set("dueAmount")} type="number" required />
          <Field label="Days overdue" value={form.daysOverdue} onChange={set("daysOverdue")} type="number" required />

          <div>
            <label className="text-sm font-medium text-ink2 block mb-1.5">Payment history</label>
            <select
              value={form.paymentHistory}
              onChange={set("paymentHistory")}
              className="w-full px-3 py-2.5 rounded-lg border border-border text-sm focus:border-teal outline-none"
            >
              <option value="good">Good</option>
              <option value="average">Average</option>
              <option value="poor">Poor</option>
            </select>
          </div>

          <Field
            label="Previous contact attempts"
            value={form.previousContactAttempts}
            onChange={set("previousContactAttempts")}
            type="number"
          />

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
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
              {saving ? "Saving…" : initial ? "Save changes" : "Add customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Field = ({ label, className = "", ...props }) => (
  <div className={className}>
    <label className="text-sm font-medium text-ink2 block mb-1.5">{label}</label>
    <input
      {...props}
      className="w-full px-3 py-2.5 rounded-lg border border-border text-sm focus:border-teal outline-none transition"
    />
  </div>
);

export default CustomerFormModal;
