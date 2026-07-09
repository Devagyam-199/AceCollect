const StatCard = ({ label, value, icon: Icon, accent = "teal", suffix }) => {
  const accents = {
    teal: "bg-teal-light text-teal-dark",
    amber: "bg-risk-mediumBg text-risk-medium",
    red: "bg-risk-highBg text-risk-high",
    green: "bg-risk-lowBg text-risk-low",
  };

  return (
    <div className="bg-white rounded-xl border border-border shadow-card p-5 flex items-start justify-between">
      <div>
        <p className="text-sm text-muted font-medium">{label}</p>
        <p className="mt-2 font-display text-2xl font-semibold text-ink2 tabular">
          {value}
          {suffix && <span className="text-base font-sans text-muted ml-1">{suffix}</span>}
        </p>
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-lg ${accents[accent]}`}>
          <Icon size={20} strokeWidth={2} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
