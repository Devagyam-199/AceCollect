// Signature element: a compact ledger-stamp style radial gauge that renders a
// customer's recovery-priority score. Color communicates urgency tier at a glance
// across dashboard, tables, and detail views.

const tier = (score) => {
  if (score >= 70) return { label: "High", color: "#C2410C", bg: "#FBEAE1" };
  if (score >= 40) return { label: "Medium", color: "#B45309", bg: "#FBF1E1" };
  return { label: "Low", color: "#15803D", bg: "#E5F5EB" };
};

const PriorityGauge = ({ score = 0, size = 40, showLabel = true }) => {
  const { label, color, bg } = tier(score);
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(score, 100) / 100) * circumference;

  return (
    <div className="flex items-center gap-2">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={bg}
            strokeWidth="4"
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth="4"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center font-mono font-medium tabular"
          style={{ fontSize: size * 0.28, color }}
        >
          {score}
        </span>
      </div>
      {showLabel && (
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{ color, backgroundColor: bg }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export default PriorityGauge;
