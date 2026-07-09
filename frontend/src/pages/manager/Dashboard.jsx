import { useEffect, useState } from "react";
import {
  Users,
  IndianRupee,
  AlertTriangle,
  ClipboardCheck,
  CheckCircle2,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import Layout from "../../components/Layout.jsx";
import StatCard from "../../components/StatCard.jsx";
import AIManagerAssistant from "../../components/AIManagerAssistant.jsx";
import { LoadingState, ErrorBanner } from "../../components/States.jsx";
import { getDashboard } from "../../api/misc.js";

const currency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const PIE_COLORS = ["#1F6F6B", "#C2410C", "#B45309", "#15803D"];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    getDashboard()
      .then((res) => {
        setData(res);
        console.log(res);
      })
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load dashboard"),
      )
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    load();

    // Numbers here (due amounts, recoveries, priority counts) change the
    // moment an officer updates an assignment elsewhere — refetch whenever
    // the manager tabs back into the browser instead of showing stale data
    // from whenever this page first mounted.
    const onFocus = () => load({ silent: true });
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const funnelData = data
    ? [
        { name: "Total", value: data.totalCustomers },
        { name: "Assigned", value: data.assignedCustomers },
        { name: "High Priority", value: data.highPriorityCustomers },
        { name: "Recovered", value: data.recoveredCustomers },
      ]
    : [];

  const pieData = data
    ? [
        { name: "Assigned", value: data.assignedCustomers },
        { name: "High Priority", value: data.highPriorityCustomers },
        { name: "Recovered", value: data.recoveredCustomers },
        {
          name: "Unassigned",
          value: Math.max(
            data.totalCustomers -
              data.assignedCustomers -
              data.recoveredCustomers,
            0,
          ),
        },
      ]
    : [];

  return (
    <Layout title="Dashboard">
      <div className="flex justify-end mb-4">
        <button
          onClick={() => load({ silent: true })}
          disabled={refreshing || loading}
          className="inline-flex items-center gap-2 bg-white border border-border hover:border-teal/40 text-sm font-medium text-ink2 px-3.5 py-2 rounded-lg transition disabled:opacity-60"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {loading && <LoadingState label="Loading portfolio overview…" />}
      {error && <ErrorBanner message={error} />}

      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <StatCard
              label="Total Customers"
              value={data.totalCustomers}
              icon={Users}
              accent="teal"
            />
            <StatCard
              label="Total Due Amount"
              value={currency(data.totalDueAmount)}
              icon={IndianRupee}
              accent="amber"
            />
            <StatCard
              label="High Priority Accounts"
              value={data.highPriorityCustomers}
              icon={AlertTriangle}
              accent="red"
            />
            <StatCard
              label="Assigned Customers"
              value={data.assignedCustomers}
              icon={ClipboardCheck}
              accent="teal"
            />
            <StatCard
              label="Recovered Customers"
              value={data.recoveredCustomers}
              icon={CheckCircle2}
              accent="green"
            />
            <StatCard
              label="Estimated Recovery"
              value={currency(data.estimatedRecovery)}
              icon={TrendingUp}
              accent="green"
            />
          </div>

          <AIManagerAssistant />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white rounded-xl border border-border shadow-card p-5">
              <h2 className="font-display font-semibold text-ink2 mb-4">
                Portfolio Funnel
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={funnelData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E3E6EC"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "#5B6478" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#5B6478" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid #E3E6EC",
                      fontSize: 13,
                    }}
                  />
                  <Bar dataKey="value" fill="#1F6F6B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl border border-border shadow-card p-5">
              <h2 className="font-display font-semibold text-ink2 mb-4">
                Portfolio Mix
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid #E3E6EC",
                      fontSize: 13,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {pieData.map((d, i) => (
                  <div
                    key={d.name}
                    className="flex items-center gap-2 text-xs text-muted"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{
                        backgroundColor: PIE_COLORS[i % PIE_COLORS.length],
                      }}
                    />
                    {d.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;
