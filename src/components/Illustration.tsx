// 3D 일러스트 자리표시자 — 소프트 살구/민트 패널 + 대형 이모지.
// 최종 디자인에서 실제 일러스트 이미지로 교체 가능한 자리입니다.
export default function Illustration({
  emoji,
  className = "",
  size = "md",
}: {
  emoji: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "lg" ? "h-40 text-6xl" : size === "sm" ? "h-24 text-4xl" : "h-32 text-5xl";
  return (
    <div
      className={`grid place-items-center rounded-2xl bg-gradient-to-br from-primary-100 to-mint-100 ${dims} ${className}`}
      aria-hidden="true"
    >
      <span className="drop-shadow-sm">{emoji}</span>
    </div>
  );
}
