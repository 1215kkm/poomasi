import Link from "next/link";
import Nav from "@/components/Nav";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminHomePage() {
  await requireAdmin();

  const [pendingMembers, pendingPriority, pendingPayments, totalMembers] =
    await Promise.all([
      prisma.user.count({ where: { status: "PENDING" } }),
      prisma.priorityRequest.count({ where: { status: "PENDING" } }),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.user.count({ where: { role: "MEMBER" } }),
    ]);

  const cards = [
    { href: "/admin/members", title: "회원 승인", desc: "가입 신청 검토 · 승인/거절", badge: pendingMembers },
    { href: "/admin/requests", title: "요청 처리", desc: "당겨쓰기 · 유료 결제 확인", badge: pendingPriority + pendingPayments },
    { href: "/admin/cohorts", title: "모집 차수", desc: "1차·2차 모집 관리", badge: 0 },
    { href: "/admin/invites", title: "초대코드", desc: "초대코드 발급/관리", badge: 0 },
  ];

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">운영자 대시보드</h1>
          <p className="mt-1 text-sm text-slate-600">전체 멤버 {totalMembers}명</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <Link key={c.href} href={c.href} className="card block hover:shadow-md">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">{c.title}</h2>
                {c.badge > 0 && (
                  <span className="badge bg-red-100 text-red-700">{c.badge}건 대기</span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-600">{c.desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
