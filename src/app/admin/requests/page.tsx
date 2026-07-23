import Nav from "@/components/Nav";
import SubmitButton from "@/components/SubmitButton";
import PageHeader from "@/components/PageHeader";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { confirmPaymentAction, decidePriorityAction } from "@/app/actions/admin";

export default async function AdminRequestsPage() {
  await requireAdmin();
  const [priorities, payments] = await Promise.all([
    prisma.priorityRequest.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { name: true, affiliation: true } } },
    }),
    prisma.payment.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { name: true, affiliation: true } } },
    }),
  ]);

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title="요청 처리"
          subtitle="당겨쓰기 요청과 유료 결제 확인을 순서대로 처리해요."
          emoji="📨"
        />

        <section className="space-y-3">
          <h2 className="text-sm font-bold text-stone-500">
            당겨쓰기(우선) 요청 ({priorities.length})
          </h2>
          {priorities.length === 0 && (
            <div className="card text-sm text-stone-500">대기 중인 요청이 없습니다.</div>
          )}
          {priorities.map((r) => (
            <div key={r.id} className="card space-y-2">
              <p className="font-semibold text-stone-900">
                {r.user.name}
                <span className="ml-2 text-sm font-normal text-stone-500">
                  {r.user.affiliation}
                </span>
              </p>
              <p className="text-sm text-stone-600">사유: {r.reason}</p>
              <div className="flex gap-2 border-t border-stone-100 pt-2">
                <form action={decidePriorityAction}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="decision" value="approve" />
                  <SubmitButton className="btn-primary">승인 (앞순번 이동)</SubmitButton>
                </form>
                <form action={decidePriorityAction}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="decision" value="reject" />
                  <SubmitButton className="btn-danger">거절</SubmitButton>
                </form>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-sm font-bold text-stone-500">
            유료 결제 확인 ({payments.length})
          </h2>
          {payments.length === 0 && (
            <div className="card text-sm text-stone-500">확인 대기 중인 결제가 없습니다.</div>
          )}
          {payments.map((p) => (
            <div key={p.id} className="card flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-stone-900">{p.user.name}</p>
                <p className="text-sm text-stone-500">
                  {p.amount.toLocaleString()}원 · {p.user.affiliation}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge bg-amber-100 text-amber-700">확인 대기</span>
                <form action={confirmPaymentAction}>
                  <input type="hidden" name="paymentId" value={p.id} />
                  <SubmitButton className="btn-primary">결제 확인 · 순번 편입</SubmitButton>
                </form>
              </div>
            </div>
          ))}
          <p className="text-xs text-stone-400">
            ※ MVP에서는 결제를 운영자가 수동 확인합니다. 확인 시 해당 멤버가 추가 기회 순번에 편입됩니다.
          </p>
        </section>
      </main>
    </div>
  );
}
