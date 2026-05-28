type SparklineProps = {
  data: number[];
  height?: number;
  tone?: "green" | "amber" | "blue";
};

export function Sparkline({ data, height = 72, tone = "green" }: SparklineProps) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  const color = {
    green: "stroke-emerald-300",
    amber: "stroke-amber-300",
    blue: "stroke-sky-300",
  }[tone];

  return (
    <svg
      aria-hidden="true"
      className="w-full overflow-visible"
      style={{ height }}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <polyline
        fill="none"
        className={`${color} drop-shadow-sm`}
        points={points}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
