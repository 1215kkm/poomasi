import Nav from "@/components/Nav";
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
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">순번 대기열</h1>
          <p className="mt-1 text-sm text-slate-600">
            모집 차수와 승인 순서에 따라 정해진 홍보 순번입니다.
          </p>
        </div>

        <section className="space-y-2">
          {waiting.length === 0 && (
            <div className="card text-sm text-slate-500">대기 중인 멤버가 없습니다.</div>
          )}
          {waiting.map((e, i) => {
            const mine = e.userId === me.id;
            return (
              <div
                key={e.id}
                className={`card flex items-center gap-4 ${
                  e.status === "ACTIVE" ? "border-primary-300 bg-primary-50" : ""
                } ${mine ? "ring-2 ring-primary-200" : ""}`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {e.user.name}
                      {mine && <span className="ml-1 text-xs text-primary-600">(나)</span>}
                    </span>
                    <span className={`badge ${badgeClass(e.status)}`}>
                      {queueStatusLabel[e.status]}
                    </span>
                    {e.pendingTurnSource && e.pendingTurnSource !== "BASE" && (
                      <span className="badge bg-slate-100 text-slate-600">
                        {turnSourceLabel[e.pendingTurnSource]}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-slate-500">
                    {e.user.cohort?.name ?? "미배정"}
                    {e.user.affiliation ? ` · ${e.user.affiliation}` : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {done.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-medium text-slate-500">기회 사용 완료</h2>
            <div className="space-y-2">
              {done.map((e) => (
                <div key={e.id} className="card flex items-center gap-3 opacity-70">
                  <span className="font-medium text-slate-700">{e.user.name}</span>
                  <span className="text-sm text-slate-400">
                    {e.user.cohort?.name ?? "미배정"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
