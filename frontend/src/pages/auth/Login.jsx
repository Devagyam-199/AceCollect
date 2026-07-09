import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const Login = () => {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      navigate(user.role === "manager" ? "/manager/dashboard" : "/officer/dashboard");
    } catch {
      // error already captured in context
    }
  };

  return (
    <div className="min-h-screen flex bg-ink">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
                <path d="M 36 0 L 0 0 0 36" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="flex items-center gap-2 relative">
          <div className="w-9 h-9 rounded-md bg-teal flex items-center justify-center">
            <Wallet size={18} className="text-white" />
          </div>
          <span className="font-display font-semibold text-xl text-white tracking-tight">
            AceCollect
          </span>
        </div>

        <div className="relative">
          <p className="font-display text-3xl text-white leading-snug max-w-md">
            Prioritize the accounts that matter, before they slip further behind.
          </p>
          <p className="text-white/50 mt-4 max-w-sm text-sm">
            AI-ranked recovery queues, field-officer assignment, and live
            portfolio visibility — in one console.
          </p>
        </div>

        <p className="text-white/30 text-xs relative">
          © {new Date().getFullYear()} AceCollect. Built for lending operations.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center bg-paper p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-8 h-8 rounded-md bg-teal flex items-center justify-center">
              <Wallet size={16} className="text-white" />
            </div>
            <span className="font-display font-semibold text-lg">AceCollect</span>
          </div>

          <div className="bg-white rounded-2xl border border-border shadow-card p-8">
            <h1 className="font-display text-xl font-semibold text-ink2">
              Sign in to your console
            </h1>
            <p className="text-sm text-muted mt-1">
              Enter the credentials issued by your administrator.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-ink2 block mb-1.5">
                  Work email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@acecollect.com"
                  className="w-full px-3 py-2.5 rounded-lg border border-border text-sm focus:border-teal outline-none transition"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-ink2 block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2.5 pr-10 rounded-lg border border-border text-sm focus:border-teal outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-risk-high bg-risk-highBg rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal hover:bg-teal-dark text-white font-medium text-sm py-2.5 rounded-lg transition disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-muted mt-6">
            Manager and field-officer accounts are provisioned by your organization.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
