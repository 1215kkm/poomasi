import Illustration from "./Illustration";

// 상단 일러스트 배너형 페이지 헤더 (목록/폼 페이지 공통)
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  emoji = "🤝",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
  emoji?: string;
}) {
  return (
    <section className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-b from-[#fdeee3] to-transparent px-6 py-7 sm:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <span className="badge bg-primary-100 text-primary-700">{eyebrow}</span>
          )}
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-stone-600">{subtitle}</p>}
        </div>
        <Illustration emoji={emoji} size="md" className="hidden w-44 shrink-0 sm:grid" />
      </div>
    </section>
  );
}
