import Link from "next/link";
import Nav from "@/components/Nav";
import NewCampaignForm from "@/components/NewCampaignForm";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { evaluateGate, getContribution } from "@/lib/contribution";

export default async function NewCampaignPage() {
  const me = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: me.id },
    include: { queueEntry: true },
  });

  const entry = user.queueEntry;
  const isMyTurn = entry?.status === "ACTIVE";
  const source = entry?.pendingTurnSource ?? "BASE";
  const canCreate =
    isMyTurn && !(source === "BASE" && entry?.isBaseTurnUsed);

  // 무임승차 방지 게이트 (기본/무료 차례만)
  let gateBlockedReason: string | undefined;
  if (canCreate && (source === "BASE" || source === "FREE")) {
    const contrib = await getContribution(user.id, user.approvedAt);
    const gate = evaluateGate(contrib, user.gateExempt);
    if (gate.blocked) gateBlockedReason = gate.reason;
  }

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <PageHeader
          eyebrow="이웃과 함께 크는 마케팅"
          title={<>홍보 요청 <span className="text-primary-500">만들기</span></>}
          subtitle="요청자는 명확한 소속과 정보를 입력해야 합니다. 등록하면 멤버들이 참여할 수 있어요."
          emoji="📣"
        />

        {!user.phoneVerified ? (
          <div className="card bg-amber-50">
            <p className="text-sm text-amber-800">
              첫 홍보 요청 전 <b>핸드폰 인증</b>이 필요합니다.
            </p>
            <Link
              href="/verify-phone?next=/campaigns/new"
              className="btn-primary mt-3 inline-block"
            >
              핸드폰 인증하기 →
            </Link>
          </div>
        ) : gateBlockedReason ? (
          <div className="card bg-red-50">
            <p className="text-sm text-red-700">⚠️ {gateBlockedReason}</p>
            <Link href="/campaigns" className="mt-3 inline-block text-sm text-primary-600 hover:underline">
              도울 홍보 찾으러 가기 →
            </Link>
          </div>
        ) : canCreate ? (
          <div className="card p-7">
            <NewCampaignForm defaultAffiliation={user.affiliation} />
          </div>
        ) : (
          <div className="card bg-amber-50">
            <p className="text-sm text-amber-800">
              지금은 홍보를 요청할 수 있는 차례가 아닙니다.
            </p>
            <Link href="/dashboard" className="mt-3 inline-block text-sm text-primary-600 hover:underline">
              내 현황으로 돌아가기 →
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
