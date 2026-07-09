import { NavLink } from "react-router-dom";
import {
  LayoutGrid,
  Users,
  UserCog,
  ClipboardList,
  FileBarChart,
  Wallet,
  Sparkles,
  X,
  Route,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const managerLinks = [
  { to: "/manager/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/manager/customers", label: "Customers", icon: Users },
  { to: "/manager/officers", label: "Officers", icon: UserCog },
  { to: "/manager/assignments", label: "Assignments", icon: ClipboardList },
  {
    to: "/manager/officer-performance",
    label: "Officer Performance",
    icon: Sparkles,
  },
  { to: "/manager/reports", label: "Reports", icon: FileBarChart },
];

const officerLinks = [
  { to: "/officer/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/officer/assignments", label: "My Assignments", icon: ClipboardList },
  { to: "/officer/route-planner", label: "Route Planner", icon: Route },
];

const Sidebar = ({ open = false, onClose = () => {} }) => {
  const { user } = useAuth();
  const links = user?.role === "manager" ? managerLinks : officerLinks;

  const content = (
    <>
      <div className="flex items-center justify-between px-6 h-16 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-teal flex items-center justify-center">
            <Wallet size={16} />
          </div>
          <span className="font-display font-semibold text-lg tracking-tight">
            AceCollect
          </span>
        </div>
        <button
          onClick={onClose}
          className="md:hidden p-1.5 rounded-lg hover:bg-white/10 text-white/70"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-teal text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-white/10 text-xs text-white/40">
        AceCollect · Recovery Console
      </div>
    </>
  );

  return (
    <>
      {/* Desktop: static sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-ink text-white h-screen sticky top-0">
        {content}
      </aside>

      {/* Mobile: slide-over drawer */}
      <div
        className={`md:hidden fixed inset-0 z-40 transition-opacity ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-ink2/50"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside
          className={`absolute left-0 top-0 h-full w-72 max-w-[80vw] bg-ink text-white flex flex-col shadow-xl transition-transform duration-200 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {content}
        </aside>
      </div>
    </>
  );
};

export default Sidebar;
