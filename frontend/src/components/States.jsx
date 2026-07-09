import { Loader2, Inbox, AlertTriangle } from "lucide-react";

export const LoadingState = ({ label = "Loading…" }) => (
  <div className="flex items-center justify-center gap-2 text-muted py-16 text-sm">
    <Loader2 size={16} className="animate-spin" />
    {label}
  </div>
);

export const EmptyState = ({ label = "Nothing here yet" }) => (
  <div className="flex flex-col items-center justify-center gap-2 text-muted py-16 text-sm">
    <Inbox size={22} />
    {label}
  </div>
);

export const ErrorBanner = ({ message }) => (
  <div className="flex items-center gap-2 text-risk-high bg-risk-highBg border border-risk-high/20 rounded-lg px-4 py-3 text-sm">
    <AlertTriangle size={16} />
    {message}
  </div>
);
