import Nav from "@/components/Nav";
import SubmitButton from "@/components/SubmitButton";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { badgeClass, memberStatusLabel } from "@/lib/labels";
import {
  approveMemberAction,
  assignCohortAction,
  rejectMemberAction,
} from "@/app/actions/admin";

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

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">회원 관리</h1>

        <section className="space-y-3">
          <h2 className="text-sm font-medium text-slate-500">승인 대기 ({pending.length})</h2>
          {pending.length === 0 && (
            <div className="card text-sm text-slate-500">대기 중인 신청이 없습니다.</div>
          )}
          {pending.map((m) => (
            <div key={m.id} className="card space-y-3">
              <div>
                <p className="font-semibold text-slate-900">
                  {m.name} <span className="text-sm font-normal text-slate-500">{m.email}</span>
                </p>
                <p className="mt-1 text-sm text-slate-600">소속: {m.affiliation ?? "-"}</p>
                {m.snsUrl && (
                  <a
                    href={m.snsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary-600 hover:underline"
                  >
                    {m.snsUrl}
                  </a>
                )}
                <p className="text-sm text-slate-500">
                  사업자: {m.businessNo ?? "-"}
                  {m.inviteUsed ? ` · 초대코드 ${m.inviteUsed.code}` : " · 초대코드 없음"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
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

        <section className="space-y-3">
          <h2 className="text-sm font-medium text-slate-500">전체 회원 ({others.length})</h2>
          {others.map((m) => (
            <div key={m.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-slate-800">
                  {m.name}{" "}
                  <span className={`badge ${badgeClass(m.status)}`}>
                    {memberStatusLabel[m.status]}
                  </span>
                </p>
                <p className="text-sm text-slate-500">
                  {m.affiliation ?? "-"} · 크레딧 {m.credits}C
                </p>
              </div>
              <form action={assignCohortAction} className="flex items-center gap-2">
                <input type="hidden" name="userId" value={m.id} />
                <select name="cohortId" className="input w-auto" defaultValue={m.cohortId ?? ""}>
                  <option value="">미배정</option>
                  {cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <SubmitButton className="btn-ghost">차수 변경</SubmitButton>
              </form>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
