import Nav from "@/components/Nav";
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
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">모집 차수</h1>
          <p className="mt-1 text-sm text-slate-600">
            가입 시기가 다른 멤버를 1차·2차 등으로 나눠 순번 우선순위를 정합니다.
          </p>
        </div>

        <div className="card">
          <CreateCohortForm />
        </div>

        <div className="space-y-2">
          {cohorts.map((c) => (
            <div key={c.id} className="card flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">{c.name}</p>
                <p className="text-sm text-slate-500">순서 {c.order}</p>
              </div>
              <span className="text-sm text-slate-500">{c._count.users}명</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
