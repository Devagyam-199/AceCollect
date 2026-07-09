import { useEffect, useState } from "react";
import { IndianRupee, Wallet, PiggyBank } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Layout from "../../components/Layout.jsx";
import StatCard from "../../components/StatCard.jsx";
import { LoadingState, EmptyState, ErrorBanner } from "../../components/States.jsx";
import { getReports } from "../../api/misc.js";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getReports()
      .then((res) => setData(res))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load reports"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Reports">
      {loading && <LoadingState label="Compiling reports…" />}
      {error && <ErrorBanner message={error} />}

      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="Total Recovery" value={currency(data.totalRecovery)} icon={IndianRupee} accent="green" />
            <StatCard label="Pending Collections" value={currency(data.pendingCollections)} icon={Wallet} accent="amber" />
            <StatCard label="Estimated Cost Saved" value={currency(data.estimatedCostSaved)} icon={PiggyBank} accent="teal" />
          </div>

          <div className="bg-white rounded-xl border border-border shadow-card p-5">
            <h2 className="font-display font-semibold text-ink2 mb-4">Officer Performance</h2>
            {data.officerPerformance?.length === 0 ? (
              <EmptyState label="No officer activity yet" />
            ) : (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.officerPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E6EC" vertical={false} />
                    <XAxis dataKey="officerName" tick={{ fontSize: 12, fill: "#5B6478" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "#5B6478" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E3E6EC", fontSize: 13 }} />
                    <Bar dataKey="recoveredAmount" fill="#1F6F6B" radius={[6, 6, 0, 0]} name="Recovered Amount" />
                  </BarChart>
                </ResponsiveContainer>

                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-muted uppercase tracking-wide border-b border-border">
                        <th className="px-4 py-2.5 font-medium">Officer</th>
                        <th className="px-4 py-2.5 font-medium">Assigned Customers</th>
                        <th className="px-4 py-2.5 font-medium">Recovered Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.officerPerformance.map((o) => (
                        <tr key={o.officerName} className="border-b border-border last:border-0">
                          <td className="px-4 py-3 text-ink2 font-medium">{o.officerName}</td>
                          <td className="px-4 py-3 font-mono tabular text-muted">{o.assignedCustomers}</td>
                          <td className="px-4 py-3 font-mono tabular text-ink2">{currency(o.recoveredAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Reports;
