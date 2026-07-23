export default function ProgressBar({
  value,
  tone = "mint",
  className = "",
}: {
  value: number; // 0~100
  tone?: "mint" | "primary" | "red";
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const fill =
    tone === "primary" ? "bg-primary-500" : tone === "red" ? "bg-red-500" : "bg-mint-500";
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-[#efe6dd] ${className}`}>
      <div className={`h-full rounded-full ${fill}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
