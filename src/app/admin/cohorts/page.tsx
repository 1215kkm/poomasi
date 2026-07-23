import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import { CreateCohortForm } from "@/components/admin/AdminForms";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminCohortsPage() {
  await requireAdmin();
  const cohorts = await prisma.cohort.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { users: true } } },
  });

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title="모집 차수"
          subtitle="가입 시기가 다른 멤버를 1차·2차 등으로 나눠 순번 우선순위를 정합니다."
          emoji="🧑‍🤝‍🧑"
        />

        <div className="card">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-primary-500 text-lg font-bold text-white">+</span>
            <h2 className="font-bold text-stone-900">새 차수 추가</h2>
          </div>
          <CreateCohortForm />
          <p className="mt-2 text-xs text-stone-400">낮은 순서부터 먼저 기회를 받아요.</p>
        </div>

        <h2 className="mb-2 mt-8 text-sm font-bold text-stone-500">차수 목록</h2>
        <div className="space-y-2">
          {cohorts.map((c) => (
            <div key={c.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-stone-300">≡</span>
                <div>
                  <p className="font-bold text-stone-900">
                    {c.name} <span className="badge ml-1 bg-primary-50 text-primary-600">순서 {c.order}</span>
                  </p>
                </div>
              </div>
              <span className="text-sm text-stone-500">멤버 {c._count.users}명</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
