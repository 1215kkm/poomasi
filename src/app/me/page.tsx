import Nav from "@/components/Nav";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { badgeClass, memberStatusLabel } from "@/lib/labels";
import { formatPhone } from "@/lib/sms";
import Link from "next/link";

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
      <main className="mx-auto max-w-2xl space-y-5 px-4 py-8">
        <h1 className="text-2xl font-bold text-stone-900">내 정보</h1>

        <div className="card space-y-3">
          <Row label="이름" value={user.name} />
          <Row label="이메일" value={user.email} />
          <Row
            label="상태"
            value={
              <span className={`badge ${badgeClass(user.status)}`}>
                {memberStatusLabel[user.status]}
              </span>
            }
          />
          <Row label="모집 차수" value={user.cohort?.name ?? "미배정"} />
          <Row label="소속 / 브랜드" value={user.affiliation ?? "-"} />
          <Row
            label="대표 SNS"
            value={
              user.snsUrl ? (
                <a
                  href={user.snsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  {user.snsUrl}
                </a>
              ) : (
                "-"
              )
            }
          />
          <Row label="사업자등록번호" value={user.businessNo ?? "-"} />
          <Row
            label="핸드폰 인증"
            value={
              user.phoneVerified ? (
                <span className="text-stone-800">
                  {user.phone ? formatPhone(user.phone) : ""}{" "}
                  <span className="badge bg-green-100 text-green-700">인증됨</span>
                </span>
              ) : (
                <Link href="/verify-phone" className="text-primary-600 hover:underline">
                  인증하기 →
                </Link>
              )
            }
          />
          <Row
            label="크레딧 잔액"
            value={<span className="font-semibold text-primary-600">{user.credits} C</span>}
          />
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold text-stone-900">크레딧 내역</h2>
          {user.creditTxns.length === 0 ? (
            <p className="text-sm text-stone-500">아직 크레딧 내역이 없습니다.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {user.creditTxns.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <span className="text-stone-700">{t.reason}</span>
                    <span className="ml-2 text-xs text-stone-400">
                      {t.createdAt.toLocaleDateString("ko-KR")}
                    </span>
                  </div>
                  <span
                    className={
                      t.amount >= 0 ? "font-medium text-green-600" : "font-medium text-red-600"
                    }
                  >
                    {t.amount >= 0 ? "+" : ""}
                    {t.amount} C
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-stone-500">{label}</span>
      <span className="text-right text-stone-800">{value}</span>
    </div>
  );
}
