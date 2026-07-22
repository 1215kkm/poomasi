import Link from "next/link";
import Nav from "@/components/Nav";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { badgeClass, campaignStatusLabel, turnSourceLabel } from "@/lib/labels";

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
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">홍보 목록</h1>
          <p className="mt-1 text-sm text-slate-600">
            진행 중인 홍보에 참여해 멤버를 돕고 크레딧을 쌓으세요.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-sm font-medium text-slate-500">진행 중</h2>
          {active.length === 0 && (
            <div className="card text-sm text-slate-500">진행 중인 홍보가 없습니다.</div>
          )}
          {active.map((c) => (
            <Link key={c.id} href={`/campaigns/${c.id}`} className="card block hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{c.title}</h3>
                    {c.owner.id === me.id && (
                      <span className="badge bg-primary-100 text-primary-700">내 홍보</span>
                    )}
                    <span className="badge bg-slate-100 text-slate-600">
                      {turnSourceLabel[c.source]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {c.owner.name} · {c.affiliation}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">요청 행동: {c.actionType}</p>
                </div>
                <div className="shrink-0 text-right text-sm text-slate-500">
                  참여 {c._count.participations}
                  {c.goalCount ? `/${c.goalCount}` : ""}명
                </div>
              </div>
            </Link>
          ))}
        </section>

        {past.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-medium text-slate-500">지난 홍보</h2>
            {past.map((c) => (
              <Link
                key={c.id}
                href={`/campaigns/${c.id}`}
                className="card block opacity-75 hover:opacity-100"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">{c.title}</span>
                  <span className={`badge ${badgeClass(c.status)}`}>
                    {campaignStatusLabel[c.status]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {c.owner.name} · 참여 {c._count.participations}명
                </p>
              </Link>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
