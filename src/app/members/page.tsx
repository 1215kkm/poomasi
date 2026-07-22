import Nav from "@/components/Nav";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getContribution, ratePercent } from "@/lib/contribution";

export default async function MembersPage() {
  const me = await requireUser();
  const members = await prisma.user.findMany({
    where: { role: "MEMBER", status: "APPROVED" },
    include: { cohort: true },
  });

  const rows = await Promise.all(
    members.map(async (m) => ({
      m,
      c: await getContribution(m.id, m.approvedAt),
    })),
  );
  rows.sort((a, b) => {
    const ra = a.c.rate ?? -1;
    const rb = b.c.rate ?? -1;
    if (rb !== ra) return rb - ra;
    return b.c.totalConfirmed - a.c.totalConfirmed;
  });

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">기여도 현황</h1>
          <p className="mt-1 text-sm text-stone-600">
            참여율 = 확인된 참여 ÷ 참여 가능했던(마감) 홍보 수. 투명하게 공개해 함께 돕는 문화를 만들어요.
          </p>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-stone-500">
                <th className="py-2 pr-3 font-medium">멤버</th>
                <th className="px-3 py-2 font-medium">참여율</th>
                <th className="px-3 py-2 font-medium">누적 참여</th>
                <th className="px-3 py-2 font-medium">크레딧</th>
                <th className="px-3 py-2 font-medium">상태</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ m, c }) => {
                const mine = m.id === me.id;
                const low = c.rate !== null && c.rate < 0.5;
                return (
                  <tr key={m.id} className="border-b border-stone-100 last:border-0">
                    <td className="py-2 pr-3">
                      <span className="font-medium text-stone-800">{m.name}</span>
                      {mine && <span className="ml-1 text-xs text-primary-600">(나)</span>}
                      <div className="text-xs text-stone-400">
                        {m.cohort?.name ?? "미배정"}
                        {m.affiliation ? ` · ${m.affiliation}` : ""}
                      </div>
                    </td>
                    <td className={`px-3 py-2 font-semibold ${low ? "text-red-600" : "text-stone-800"}`}>
                      {ratePercent(c.rate)}
                      <span className="ml-1 text-xs font-normal text-stone-400">
                        ({c.participated}/{c.eligibleCount})
                      </span>
                    </td>
                    <td className="px-3 py-2 text-stone-700">{c.totalConfirmed}</td>
                    <td className="px-3 py-2 text-primary-600">{m.credits}C</td>
                    <td className="px-3 py-2">
                      {m.onVacation && (
                        <span className="badge bg-stone-100 text-stone-600">휴면</span>
                      )}
                      {m.gateExempt && (
                        <span className="badge bg-primary-100 text-primary-700">예외</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
