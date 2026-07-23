import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import Avatar from "@/components/Avatar";
import { requireUser } from "@/lib/auth";
import { getQueue } from "@/lib/queue";
import { badgeClass, queueStatusLabel, turnSourceLabel } from "@/lib/labels";

export default async function QueuePage() {
  const me = await requireUser();
  const queue = await getQueue();

  const waiting = queue.filter((e) => e.status !== "DONE");
  const done = queue.filter((e) => e.status === "DONE");

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title={<>순번 <span className="text-primary-500">대기열</span></>}
          subtitle="모집 차수와 승인 순서에 따라 정해진 홍보 순번입니다."
          emoji="🔢"
        />

        <section className="space-y-2">
          {waiting.length === 0 && (
            <div className="card text-sm text-stone-500">대기 중인 멤버가 없습니다.</div>
          )}
          {waiting.map((e, i) => {
            const mine = e.userId === me.id;
            const active = e.status === "ACTIVE";
            return (
              <div
                key={e.id}
                className={`card flex items-center gap-4 ${
                  active ? "border-primary-300 bg-primary-50/60" : ""
                } ${mine ? "ring-2 ring-primary-200" : ""}`}
              >
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    active ? "bg-primary-500 text-white" : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {i + 1}
                </div>
                <Avatar name={e.user.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-stone-900">
                      {e.user.name}
                      {mine && <span className="ml-1 text-xs text-primary-600">(나)</span>}
                    </span>
                    <span className={`badge ${badgeClass(e.status)}`}>
                      {queueStatusLabel[e.status]}
                    </span>
                    {e.pendingTurnSource && e.pendingTurnSource !== "BASE" && (
                      <span className="badge bg-stone-100 text-stone-600">
                        {turnSourceLabel[e.pendingTurnSource]}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-stone-500">
                    {e.user.cohort?.name ?? "미배정"}
                    {e.user.affiliation ? ` · ${e.user.affiliation}` : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {done.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 text-sm font-bold text-stone-500">기회 사용 완료</h2>
            <div className="space-y-2">
              {done.map((e) => (
                <div key={e.id} className="card flex items-center gap-3 py-3 opacity-70">
                  <Avatar name={e.user.name} size="sm" />
                  <span className="font-medium text-stone-700">{e.user.name}</span>
                  <span className="text-sm text-stone-400">{e.user.cohort?.name ?? "미배정"}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
