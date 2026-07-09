import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/auth/Login.jsx";

import ManagerDashboard from "./pages/manager/Dashboard.jsx";
import Customers from "./pages/manager/Customers.jsx";
import Officers from "./pages/manager/Officers.jsx";
import Assignments from "./pages/manager/Assignments.jsx";
import Reports from "./pages/manager/Reports.jsx";
import OfficerPerformance from "./pages/manager/OfficerPerformance.jsx";

import OfficerDashboard from "./pages/officer/Dashboard.jsx";
import MyAssignments from "./pages/officer/MyAssignments.jsx";
import AssignmentDetail from "./pages/officer/AssignmentDetail.jsx";
import RoutePlanner from "./pages/officer/RoutePlanner.jsx";

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user.role === "manager" ? "/manager/dashboard" : "/officer/dashboard"}
      replace
    />
  );
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute allowedRoles={["manager"]} />}>
        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        <Route path="/manager/customers" element={<Customers />} />
        <Route path="/manager/officers" element={<Officers />} />
        <Route path="/manager/assignments" element={<Assignments />} />
        <Route
          path="/manager/officer-performance"
          element={<OfficerPerformance />}
        />
        <Route path="/manager/reports" element={<Reports />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["officer"]} />}>
        <Route path="/officer/dashboard" element={<OfficerDashboard />} />
        <Route path="/officer/assignments" element={<MyAssignments />} />
        <Route path="/officer/assignments/:id" element={<AssignmentDetail />} />
        <Route path="/officer/route-planner" element={<RoutePlanner />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
