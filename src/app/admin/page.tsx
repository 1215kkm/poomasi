import Link from "next/link";
import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import { UserCheckIcon, InboxIcon, UsersIcon, TicketIcon, ArrowRightIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminHomePage() {
  await requireAdmin();

  const [pendingMembers, pendingPriority, pendingPayments, totalMembers, cohortCount, openInvites] =
    await Promise.all([
      prisma.user.count({ where: { status: "PENDING" } }),
      prisma.priorityRequest.count({ where: { status: "PENDING" } }),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.user.count({ where: { role: "MEMBER" } }),
      prisma.cohort.count(),
      prisma.inviteCode.count({ where: { usedBy: null } }),
    ]);

  const cards = [
    {
      href: "/admin/members",
      title: "회원 승인",
      desc: "가입 신청을 검토하고 차수를 배정해요.",
      icon: <UserCheckIcon className="h-7 w-7" />,
      tile: "bg-primary-100 text-primary-600",
      badge: pendingMembers > 0 ? `대기 ${pendingMembers}건` : null,
      badgeCls: "bg-red-100 text-red-600",
      cta: true,
    },
    {
      href: "/admin/requests",
      title: "요청 처리",
      desc: "당겨쓰기와 유료 결제를 확인해요.",
      icon: <InboxIcon className="h-7 w-7" />,
      tile: "bg-primary-100 text-primary-600",
      badge: pendingPriority + pendingPayments > 0 ? `대기 ${pendingPriority + pendingPayments}건` : null,
      badgeCls: "bg-amber-100 text-amber-700",
    },
    {
      href: "/admin/cohorts",
      title: "모집 차수",
      desc: "모집 그룹과 순번 우선순위를 관리해요.",
      icon: <UsersIcon className="h-7 w-7" />,
      tile: "bg-mint-100 text-mint-600",
      badge: `${cohortCount}개 차수`,
      badgeCls: "bg-stone-100 text-stone-500",
    },
    {
      href: "/admin/invites",
      title: "초대코드",
      desc: "신뢰할 수 있는 지인의 초대코드를 발급해요.",
      icon: <TicketIcon className="h-7 w-7" />,
      tile: "bg-mint-100 text-mint-600",
      badge: `사용 가능 ${openInvites}개`,
      badgeCls: "bg-green-100 text-green-700",
    },
  ];

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title="운영자 대시보드"
          subtitle={`전체 멤버 ${totalMembers}명 · 오늘 처리할 일을 확인해요.`}
          emoji="🗂️"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className={`card flex gap-4 transition-all hover:-translate-y-0.5 hover:shadow-soft-lg ${
                c.cta ? "border-primary-300" : ""
              }`}
            >
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${c.tile}`}>{c.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-stone-900">{c.title}</h2>
                  {c.badge && <span className={`badge ${c.badgeCls}`}>{c.badge}</span>}
                </div>
                <p className="mt-1 text-sm text-stone-600">{c.desc}</p>
                {c.cta && (
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary-600">
                    관리하기 <ArrowRightIcon className="h-4 w-4" />
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
