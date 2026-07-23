import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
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
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title="초대코드"
          subtitle="믿을 수 있는 지인을 초대할 때 사용합니다. 코드는 1회만 사용됩니다."
          emoji="🎟️"
        />

        <div className="card">
          <h2 className="mb-4 font-bold text-stone-900">새 초대코드 발급</h2>
          <CreateInviteForm />
          <p className="mt-2 text-xs text-stone-400">영문 대문자와 숫자를 사용할 수 있어요.</p>
        </div>

        <h2 className="mb-2 mt-8 text-sm font-bold text-stone-500">발급된 코드</h2>
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-stone-400">
                <th className="px-5 py-3 font-medium">코드</th>
                <th className="px-3 py-3 font-medium">상태</th>
                <th className="px-3 py-3 font-medium">발급일</th>
                <th className="px-5 py-3 font-medium">사용자</th>
              </tr>
            </thead>
            <tbody>
              {invites.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-stone-400">발급된 초대코드가 없습니다.</td>
                </tr>
              )}
              {invites.map((inv) => (
                <tr key={inv.id} className="border-t border-[#f4ece4]">
                  <td className="px-5 py-3.5 font-mono font-semibold text-stone-800">{inv.code}</td>
                  <td className="px-3 py-3.5">
                    {inv.usedBy ? (
                      <span className="badge bg-stone-100 text-stone-500">사용됨</span>
                    ) : (
                      <span className="badge bg-green-100 text-green-700">사용 가능</span>
                    )}
                  </td>
                  <td className="px-3 py-3.5 text-stone-500">{inv.createdAt.toLocaleDateString("ko-KR")}</td>
                  <td className="px-5 py-3.5 text-stone-600">{inv.usedBy?.name ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
