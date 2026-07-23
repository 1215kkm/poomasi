import Link from "next/link";
import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { badgeClass, memberStatusLabel } from "@/lib/labels";
import { formatPhone } from "@/lib/sms";

export default async function MePage() {
  const me = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: me.id },
    include: {
      cohort: true,
      creditTxns: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          title="내 정보"
          subtitle="내 프로필과 인증 상태, 크레딧 내역을 확인해요."
          emoji="🪪"
        />

        <div className="grid gap-4 md:grid-cols-2">
          {/* 프로필 */}
          <div className="card p-0">
            <h2 className="border-b border-[#f4ece4] px-6 py-4 font-bold text-stone-900">프로필 정보</h2>
            <div className="px-6">
              <Row label="이름" value={user.name} />
              <Row label="이메일" value={user.email} />
              <Row
                label="상태"
                value={<span className={`badge ${badgeClass(user.status)}`}>{memberStatusLabel[user.status]}</span>}
              />
              <Row label="모집 차수" value={user.cohort?.name ?? "미배정"} />
              <Row label="소속·브랜드" value={user.affiliation ?? "-"} />
              <Row
                label="대표 SNS"
                value={
                  user.snsUrl ? (
                    <a href={user.snsUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                      {user.snsUrl}
                    </a>
                  ) : "-"
                }
              />
              <Row label="사업자등록번호" value={user.businessNo ?? "-"} />
              <Row
                label="핸드폰 인증"
                value={
                  user.phoneVerified ? (
                    <span>
                      {user.phone ? formatPhone(user.phone) : ""}{" "}
                      <span className="badge bg-green-100 text-green-700">인증됨</span>
                    </span>
                  ) : (
                    <Link href="/verify-phone" className="text-primary-600 hover:underline">인증하기 →</Link>
                  )
                }
              />
            </div>
            <div className="m-4 flex items-center justify-between rounded-xl bg-primary-50 px-5 py-4">
              <span className="font-semibold text-stone-800">크레딧 잔액</span>
              <span className="text-2xl font-extrabold text-primary-600">{user.credits} C</span>
            </div>
          </div>

          {/* 크레딧 내역 */}
          <div className="rounded-2xl bg-gradient-to-b from-primary-50 to-[#fbf6f2] p-5">
            <h2 className="mb-3 px-1 font-bold text-stone-900">크레딧 내역</h2>
            {user.creditTxns.length === 0 ? (
              <div className="card text-sm text-stone-500">아직 크레딧 내역이 없습니다.</div>
            ) : (
              <ul className="space-y-2.5">
                {user.creditTxns.map((t) => (
                  <li key={t.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 shadow-sm">
                    <div>
                      <p className="font-medium text-stone-800">{t.reason}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-stone-400">{t.createdAt.toLocaleDateString("ko-KR")}</span>
                      <span className={`w-16 text-right font-bold ${t.amount >= 0 ? "text-mint-600" : "text-red-500"}`}>
                        {t.amount >= 0 ? "+" : ""}{t.amount} C
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#f4ece4] py-3.5 text-sm last:border-0">
      <span className="text-stone-500">{label}</span>
      <span className="text-right text-stone-800">{value}</span>
    </div>
  );
}
