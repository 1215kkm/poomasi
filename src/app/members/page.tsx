import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import Avatar from "@/components/Avatar";
import ProgressBar from "@/components/ProgressBar";
import { UsersIcon } from "@/components/icons";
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
    members.map(async (m) => ({ m, c: await getContribution(m.id, m.approvedAt) })),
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
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title={<>기여도 <span className="text-primary-500">현황</span></>}
          subtitle="참여율 = 확인된 참여 ÷ 참여 가능했던(마감) 홍보 수. 투명하게 공개해 함께 돕는 문화를 만들어요."
          emoji="📊"
        />

        <div className="card overflow-x-auto p-0">
          <div className="flex justify-end px-5 pt-4">
            <span className="rounded-full border border-[#e7dbd0] bg-white px-3.5 py-1.5 text-sm text-stone-500">
              참여율 높은 순
            </span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-stone-400">
                <th className="px-5 py-3 font-medium">멤버</th>
                <th className="px-3 py-3 font-medium">참여율</th>
                <th className="px-3 py-3 font-medium">누적 참여</th>
                <th className="px-3 py-3 font-medium">크레딧</th>
                <th className="px-5 py-3 font-medium">상태</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ m, c }) => {
                const mine = m.id === me.id;
                const low = c.rate !== null && c.rate < 0.5;
                return (
                  <tr key={m.id} className="border-t border-[#f4ece4]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={m.name} />
                        <div>
                          <span className="font-semibold text-stone-800">{m.name}</span>
                          {mine && <span className="ml-1 text-xs text-primary-600">(나)</span>}
                          <div className="text-xs text-stone-400">
                            {m.cohort?.name ?? "미배정"}
                            {m.affiliation ? ` · ${m.affiliation}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="min-w-[180px] px-3 py-4">
                      <div className="flex items-center gap-3">
                        <ProgressBar value={(c.rate ?? 0) * 100} tone={low ? "red" : "mint"} className="max-w-[120px]" />
                        <span className={`whitespace-nowrap font-semibold ${low ? "text-red-600" : "text-mint-600"}`}>
                          {ratePercent(c.rate)}{" "}
                          <span className="font-normal text-stone-400">({c.participated}/{c.eligibleCount})</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-stone-700">{c.totalConfirmed}회</td>
                    <td className="px-3 py-4 font-medium text-stone-800">{m.credits} C</td>
                    <td className="px-5 py-4">
                      {m.onVacation ? (
                        <span className="badge bg-amber-100 text-amber-700">휴면</span>
                      ) : m.gateExempt ? (
                        <span className="badge bg-primary-100 text-primary-700">게이트 예외</span>
                      ) : (
                        <span className="badge bg-green-100 text-green-700">활동 중</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-primary-50/70 px-5 py-4 text-sm text-stone-600">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-500 text-white">
            <UsersIcon className="h-5 w-5" />
          </span>
          서로의 기여를 투명하게 확인하면 품앗이가 오래 이어져요.
        </div>
      </main>
    </div>
  );
}
