import Link from "next/link";
import Nav from "@/components/Nav";
import NewCampaignForm from "@/components/NewCampaignForm";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">홍보 요청 만들기</h1>
        <p className="mb-6 text-sm text-slate-600">
          요청자는 명확한 소속/정보를 입력해야 합니다. 등록하면 멤버들이 참여할 수 있어요.
        </p>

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
        ) : canCreate ? (
          <div className="card">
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
