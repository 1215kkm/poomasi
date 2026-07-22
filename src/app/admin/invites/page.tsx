import Nav from "@/components/Nav";
import { CreateInviteForm } from "@/components/admin/AdminForms";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminInvitesPage() {
  await requireAdmin();
  const invites = await prisma.inviteCode.findMany({
    orderBy: { createdAt: "desc" },
    include: { usedBy: { select: { name: true } } },
  });

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">초대코드</h1>
          <p className="mt-1 text-sm text-stone-600">
            믿을 수 있는 지인을 초대할 때 사용합니다. 코드는 1회만 사용됩니다.
          </p>
        </div>

        <div className="card">
          <CreateInviteForm />
        </div>

        <div className="space-y-2">
          {invites.length === 0 && (
            <div className="card text-sm text-stone-500">발급된 초대코드가 없습니다.</div>
          )}
          {invites.map((inv) => (
            <div key={inv.id} className="card flex items-center justify-between">
              <span className="font-mono font-semibold text-stone-900">{inv.code}</span>
              {inv.usedBy ? (
                <span className="badge bg-stone-100 text-stone-600">
                  사용됨 · {inv.usedBy.name}
                </span>
              ) : (
                <span className="badge bg-green-100 text-green-700">사용 가능</span>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
