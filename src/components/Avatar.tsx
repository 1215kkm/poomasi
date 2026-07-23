// 이니셜 원형 아바타 — 이름 기반 색상
const COLORS = [
  "bg-primary-500",
  "bg-mint-500",
  "bg-primary-400",
  "bg-amber-400",
  "bg-mint-600",
];

export default function Avatar({
  name,
  size = "md",
  className = "",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const initial = name?.trim().charAt(0) || "?";
  const code = initial.charCodeAt(0) || 0;
  const color = COLORS[code % COLORS.length];
  const dims =
    size === "lg" ? "h-12 w-12 text-lg" : size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${color} ${dims} ${className}`}
    >
      {initial}
    </span>
  );
}
