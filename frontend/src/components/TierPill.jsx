const tiers = {
  High: "bg-risk-highBg text-risk-high",
  Medium: "bg-risk-mediumBg text-risk-medium",
  Low: "bg-risk-lowBg text-risk-low",
  Excellent: "bg-risk-lowBg text-risk-low",
  Good: "bg-teal-light text-teal-dark",
  Average: "bg-risk-mediumBg text-risk-medium",
  "Needs Improvement": "bg-risk-highBg text-risk-high",
};

const TierPill = ({ value }) => (
  <span
    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
      tiers[value] || "bg-paper text-muted"
    }`}
  >
    {value}
  </span>
);

export default TierPill;
