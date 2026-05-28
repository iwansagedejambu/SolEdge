type MetricLineProps = {
  label: string;
  value: string;
  tone?: "positive" | "warning" | "muted";
};

export function MetricLine({ label, value, tone = "muted" }: MetricLineProps) {
  const toneClass = {
    positive: "text-emerald-300",
    warning: "text-amber-300",
    muted: "text-foreground",
  }[tone];

  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-mono font-medium ${toneClass}`}>{value}</span>
    </div>
  );
}
