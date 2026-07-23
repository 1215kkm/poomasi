import Nav from "@/components/Nav";
import SubmitButton from "@/components/SubmitButton";
import PageHeader from "@/components/PageHeader";
import Avatar from "@/components/Avatar";
import { LinkIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { badgeClass, memberStatusLabel } from "@/lib/labels";
import { getContribution, ratePercent } from "@/lib/contribution";
import {
  approveMemberAction,
  assignCohortAction,
  rejectMemberAction,
} from "@/app/actions/admin";
import { toggleGateExemptAction } from "@/app/actions/fairness";

export default async function AdminMembersPage() {
  await requireAdmin();
  const [members, cohorts] = await Promise.all([
    prisma.user.findMany({
      where: { role: "MEMBER" },
      orderBy: [{ status: "asc" }, { createdAt: "asc" }],
      include: { cohort: true, inviteUsed: true },
    }),
    prisma.cohort.findMany({ orderBy: { order: "asc" } }),
  ]);

  const pending = members.filter((m) => m.status === "PENDING");
  const others = members.filter((m) => m.status !== "PENDING");
  const contribs = new Map(
    await Promise.all(
      others.map(
        async (m) => [m.id, await getContribution(m.id, m.approvedAt)] as const,
      ),
    ),
  );

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title="회원 관리"
          subtitle="가입 신청을 검토하고 멤버 상태를 관리해요."
          emoji="✅"
        />

        <section className="space-y-3">
          <h2 className="text-sm font-bold text-stone-500">승인 대기 ({pending.length})</h2>
          {pending.length === 0 && (
            <div className="card text-sm text-stone-500">대기 중인 신청이 없습니다.</div>
          )}
          {pending.map((m) => (
            <div key={m.id} className="card space-y-3">
              <div className="flex gap-3">
                <Avatar name={m.name} size="lg" />
                <div className="min-w-0">
                  <p className="font-bold text-stone-900">
                    {m.name} <span className="text-sm font-normal text-stone-400">· {m.email}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-stone-600">{m.affiliation ?? "-"}</p>
                  {m.snsUrl && (
                    <a
                      href={m.snsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-sm text-stone-500 hover:text-primary-600 hover:underline"
                    >
                      <LinkIcon className="h-4 w-4" />{m.snsUrl}
                    </a>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="badge bg-stone-100 text-stone-600">
                      {m.businessNo ? "사업자 있음" : "사업자 없음"}
                    </span>
                    {m.inviteUsed && (
                      <span className="badge bg-primary-50 text-primary-600">초대코드 사용</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-[#f4ece4] pt-3">
                <form action={approveMemberAction} className="flex items-center gap-2">
                  <input type="hidden" name="userId" value={m.id} />
                  <select name="cohortId" className="input w-auto" defaultValue={m.cohortId ?? ""}>
                    <option value="">차수 미배정</option>
                    {cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <SubmitButton className="btn-primary">승인</SubmitButton>
                </form>
                <form action={rejectMemberAction}>
                  <input type="hidden" name="userId" value={m.id} />
                  <SubmitButton className="btn-danger">거절</SubmitButton>
                </form>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-sm font-bold text-stone-500">전체 회원 ({others.length})</h2>
          {others.map((m) => {
            const c = contribs.get(m.id);
            const low = c && c.rate !== null && c.rate < 0.5;
            return (
              <div key={m.id} className="card flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} />
                  <div>
                    <p className="font-semibold text-stone-800">
                      {m.name}{" "}
                      <span className={`badge ${badgeClass(m.status)}`}>
                        {memberStatusLabel[m.status]}
                      </span>
                      {m.onVacation && (
                        <span className="badge ml-1 bg-amber-100 text-amber-700">휴면</span>
                      )}
                    </p>
                    <p className="text-sm text-stone-500">
                      {m.affiliation ?? "-"} · 크레딧 {m.credits}C · 참여율{" "}
                      <span className={low ? "font-medium text-red-600" : "text-mint-600"}>
                        {c ? ratePercent(c.rate) : "—"}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={toggleGateExemptAction}>
                    <input type="hidden" name="userId" value={m.id} />
                    <input type="hidden" name="value" value={m.gateExempt ? "false" : "true"} />
                    <SubmitButton className="btn-ghost">
                      {m.gateExempt ? "예외 해제" : "게이트 예외 허용"}
                    </SubmitButton>
                  </form>
                  <form action={assignCohortAction} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={m.id} />
                    <select name="cohortId" className="input w-auto" defaultValue={m.cohortId ?? ""}>
                      <option value="">미배정</option>
                      {cohorts.map((c2) => (
                        <option key={c2.id} value={c2.id}>
                          {c2.name}
                        </option>
                      ))}
                    </select>
                    <SubmitButton className="btn-ghost">차수 변경</SubmitButton>
                  </form>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
