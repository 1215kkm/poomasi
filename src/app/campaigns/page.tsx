import Link from "next/link";
import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import ProgressBar from "@/components/ProgressBar";
import { ArrowRightIcon } from "@/components/icons";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { badgeClass, campaignStatusLabel, turnSourceLabel } from "@/lib/labels";

function Thumb({ title }: { title: string }) {
  return (
    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary-100 to-mint-100 text-2xl">
      {title.includes("캔들") ? "🕯️" : title.includes("음료") || title.includes("메뉴") ? "🥤" : title.includes("이벤트") || title.includes("체험") ? "🎁" : "📣"}
    </div>
  );
}

export default async function CampaignsPage() {
  const me = await requireUser();
  const campaigns = await prisma.campaign.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      owner: { select: { id: true, name: true } },
      _count: { select: { participations: true } },
    },
  });

  const active = campaigns.filter((c) => c.status === "ACTIVE");
  const past = campaigns.filter((c) => c.status !== "ACTIVE");

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title={<>홍보 <span className="text-primary-500">목록</span></>}
          subtitle="진행 중인 홍보에 참여해 멤버를 돕고 크레딧을 쌓으세요."
          emoji="📣"
        />

        <section className="space-y-3">
          <h2 className="text-sm font-bold text-stone-500">진행 중</h2>
          {active.length === 0 && (
            <div className="card text-sm text-stone-500">진행 중인 홍보가 없습니다.</div>
          )}
          {active.map((c) => {
            const goal = c.goalCount ?? 10;
            const pct = Math.min(100, Math.round((c._count.participations / goal) * 100));
            const mine = c.owner.id === me.id;
            return (
              <Link
                key={c.id}
                href={`/campaigns/${c.id}`}
                className={`card flex items-center gap-4 transition-all hover:-translate-y-0.5 hover:shadow-soft-lg ${
                  mine ? "border-primary-200 bg-primary-50/40" : ""
                }`}
              >
                <Thumb title={c.title} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-stone-900">{c.title}</h3>
                    {mine && <span className="badge bg-primary-100 text-primary-700">내 홍보</span>}
                    <span className="badge bg-stone-100 text-stone-600">{turnSourceLabel[c.source]}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-stone-600">{c.owner.name} · {c.affiliation}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.actionType.split(",").map((a) => (
                      <span key={a} className="badge bg-primary-50 text-primary-600">{a.trim()}</span>
                    ))}
                  </div>
                </div>
                <div className="hidden w-40 shrink-0 sm:block">
                  <p className="mb-1.5 text-right text-sm text-stone-500">
                    참여 <b className="text-stone-800">{c._count.participations}</b>/{goal}명
                  </p>
                  <ProgressBar value={pct} tone="mint" />
                </div>
                <ArrowRightIcon className="hidden h-5 w-5 shrink-0 text-primary-400 sm:block" />
              </Link>
            );
          })}
        </section>

        {past.length > 0 && (
          <section className="mt-8 space-y-2">
            <h2 className="text-sm font-bold text-stone-500">지난 홍보</h2>
            {past.map((c) => (
              <Link
                key={c.id}
                href={`/campaigns/${c.id}`}
                className="card flex items-center gap-3 py-3 opacity-80 transition-opacity hover:opacity-100"
              >
                <Thumb title={c.title} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-stone-700">{c.title}</p>
                  <p className="text-sm text-stone-500">
                    {c.owner.name} · 참여 {c._count.participations}명
                    {c.completedAt ? ` · ${c.completedAt.toLocaleDateString("ko-KR")}` : ""}
                  </p>
                </div>
                <span className={`badge ${badgeClass(c.status)}`}>{campaignStatusLabel[c.status]}</span>
              </Link>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
