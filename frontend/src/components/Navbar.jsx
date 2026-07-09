import { LogOut, Bell, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const Navbar = ({ title, onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="h-16 sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-border flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 -ml-2 rounded-lg hover:bg-paper text-ink2 shrink-0"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-display text-base sm:text-lg font-semibold text-ink2 truncate">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <button
          className="p-2 rounded-lg hover:bg-paper text-muted"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>

        <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-border">
          <div className="w-9 h-9 rounded-full bg-teal-light text-teal-dark flex items-center justify-center font-medium text-sm shrink-0">
            {initials || "U"}
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-sm font-medium text-ink2">{user?.name}</p>
            <p className="text-xs text-muted capitalize">{user?.role}</p>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="p-2 rounded-lg hover:bg-paper text-muted"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
