const styles = {
  Pending: "bg-risk-mediumBg text-risk-medium",
  Assigned: "bg-teal-light text-teal-dark",
  Recovered: "bg-risk-lowBg text-risk-low",
  Visited: "bg-teal-light text-teal-dark",
  manager: "bg-ink text-white",
  officer: "bg-teal-light text-teal-dark",
};

const Badge = ({ children }) => (
  <span
    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
      styles[children] || "bg-paper text-muted"
    }`}
  >
    {children}
  </span>
);

export default Badge;
