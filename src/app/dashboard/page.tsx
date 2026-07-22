import Link from "next/link";
import Nav from "@/components/Nav";
import ActionButton from "@/components/ActionButton";
import PriorityRequestForm from "@/components/PriorityRequestForm";
import VacationToggle from "@/components/VacationToggle";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { evaluateGate, getContribution, ratePercent } from "@/lib/contribution";
import {
  badgeClass,
  memberStatusLabel,
  queueStatusLabel,
} from "@/lib/labels";
import { EXTRA_TURN_CREDIT_COST, PAID_TURN_AMOUNT } from "@/lib/constants";
import {
  deferTurnAction,
  requeueFreeAction,
  requeueWithCreditAction,
  requestPaidTurnAction,
} from "@/app/actions/turn";

export default async function DashboardPage() {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    include: { cohort: true, queueEntry: true },
  });

  const isMemberActive = user.status === "APPROVED";
  const entry = user.queueEntry;

  const activeCampaign = isMemberActive
    ? await prisma.campaign.findFirst({
        where: { ownerId: user.id, status: "ACTIVE" },
      })
    : null;
  const pendingPayment = await prisma.payment.findFirst({
    where: { userId: user.id, status: "PENDING" },
  });
  const pendingPriority = await prisma.priorityRequest.findFirst({
    where: { userId: user.id, status: "PENDING" },
  });

  const myPosition = entry
    ? (await prisma.queueEntry.count({
        where: { status: { not: "DONE" }, position: { lte: entry.position } },
      }))
    : null;

  const contrib = isMemberActive
    ? await getContribution(user.id, user.approvedAt)
    : null;
  const gate = contrib ? evaluateGate(contrib, user.gateExempt) : null;

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-stone-900">{user.name} 님</h1>
          <span className={`badge ${badgeClass(user.status)}`}>
            {memberStatusLabel[user.status]}
          </span>
        </div>

        {/* 승인 대기/거절 안내 */}
        {user.status === "PENDING" && (
          <div className="card bg-amber-50">
            <p className="text-sm text-amber-800">
              가입 신청이 접수되었습니다. 운영자가 소속·SNS 정보를 확인한 뒤 승인하면
              품앗이 순번에 참여할 수 있어요.
            </p>
          </div>
        )}
        {user.status === "REJECTED" && (
          <div className="card bg-red-50">
            <p className="text-sm text-red-700">가입이 거절되었습니다. 운영자에게 문의해 주세요.</p>
          </div>
        )}

        {isMemberActive && (
          <>
            {/* 핸드폰 인증 안내 (첫 홍보 요청 전 필수) */}
            {!user.phoneVerified && (
              <div className="card flex flex-wrap items-center justify-between gap-3 bg-amber-50">
                <p className="text-sm text-amber-800">
                  📱 첫 홍보 요청 전 <b>핸드폰 인증</b>이 필요합니다.
                </p>
                <Link href="/verify-phone" className="btn-primary">
                  핸드폰 인증하기
                </Link>
              </div>
            )}

            {/* 요약 카드 */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="card">
                <p className="text-sm text-stone-500">모집 차수</p>
                <p className="mt-1 text-lg font-semibold">{user.cohort?.name ?? "미배정"}</p>
              </div>
              <div className="card">
                <p className="text-sm text-stone-500">내 순번</p>
                <p className="mt-1 text-lg font-semibold">
                  {entry
                    ? entry.status === "DONE"
                      ? "기회 사용함"
                      : `${myPosition}번째`
                    : "대기열 없음"}
                </p>
              </div>
              <div className="card">
                <p className="text-sm text-stone-500">크레딧</p>
                <p className="mt-1 text-lg font-semibold text-primary-600">{user.credits} C</p>
              </div>
            </div>

            {/* 내 기여도 & 휴면 */}
            {contrib && (
              <div className="card space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-stone-900">내 기여도</h2>
                  <VacationToggle on={user.onVacation} />
                </div>
                <p className="text-sm text-stone-600">
                  참여율{" "}
                  <b className={contrib.rate !== null && contrib.rate < 0.5 ? "text-red-600" : "text-stone-900"}>
                    {ratePercent(contrib.rate)}
                  </b>{" "}
                  <span className="text-stone-400">
                    (확인 참여 {contrib.participated}/{contrib.eligibleCount} · 누적 {contrib.totalConfirmed}회)
                  </span>
                </p>
                {user.onVacation && (
                  <p className="text-sm text-amber-700">
                    휴면 모드 중입니다. 순번에서 제외되어 있어요.
                  </p>
                )}
                {gate?.blocked && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    ⚠️ {gate.reason}
                  </p>
                )}
                {user.gateExempt && (
                  <p className="text-xs text-primary-600">운영자 예외 허용 상태입니다.</p>
                )}
              </div>
            )}

            {/* 순번/차례 상태 */}
            <div className="card">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-stone-900">내 차례 관리</h2>
                {entry && (
                  <span className={`badge ${badgeClass(entry.status)}`}>
                    {queueStatusLabel[entry.status]}
                  </span>
                )}
              </div>

              {/* 현재 차례 */}
              {entry?.status === "ACTIVE" && !activeCampaign && (
                <div className="space-y-3">
                  <p className="text-sm text-stone-600">
                    🎉 지금은 <b>당신의 차례</b>입니다. 홍보를 요청하면 멤버들이 도와줘요.
                  </p>
                  <div className="flex flex-wrap items-start gap-2">
                    <Link href="/campaigns/new" className="btn-primary">
                      홍보 요청 만들기
                    </Link>
                    <ActionButton
                      action={deferTurnAction}
                      confirm="다음 순번과 순서를 바꿉니다. 계속할까요?"
                    >
                      보류 (다음 사람과 순서 바꾸기)
                    </ActionButton>
                  </div>
                </div>
              )}

              {/* 진행 중 캠페인 */}
              {activeCampaign && (
                <div className="space-y-2">
                  <p className="text-sm text-stone-600">진행 중인 홍보가 있습니다.</p>
                  <Link href={`/campaigns/${activeCampaign.id}`} className="btn-primary">
                    내 홍보 관리하기
                  </Link>
                </div>
              )}

              {/* 대기 중 (기본기회 미사용) */}
              {entry?.status === "WAITING" && !entry.isBaseTurnUsed && (
                <div className="space-y-4">
                  <p className="text-sm text-stone-600">
                    순번을 기다리는 중입니다. 급하다면 <b>당겨쓰기</b>를 공식 요청할 수 있어요.
                  </p>
                  {pendingPriority ? (
                    <p className="text-sm text-amber-700">당겨쓰기 요청이 운영자 승인 대기 중입니다.</p>
                  ) : (
                    <PriorityRequestForm />
                  )}
                  <ActionButton
                    action={deferTurnAction}
                    confirm="다음 순번과 순서를 바꿉니다. 계속할까요?"
                  >
                    보류 (다음 사람과 순서 바꾸기)
                  </ActionButton>
                </div>
              )}

              {/* 기본 기회 사용 완료 → 추가 기회 */}
              {entry?.isBaseTurnUsed && entry.status === "DONE" && (
                <div className="space-y-3">
                  <p className="text-sm text-stone-600">
                    기본 홍보 기회를 사용했습니다. 추가 기회를 원하면 아래에서 선택하세요.
                  </p>
                  <div className="flex flex-wrap items-start gap-3">
                    <ActionButton action={requeueFreeAction} successText="맨 뒤로 재대기했습니다.">
                      무료 재대기 (맨 뒤로)
                    </ActionButton>
                    <ActionButton
                      action={requeueWithCreditAction}
                      confirm={`크레딧 ${EXTRA_TURN_CREDIT_COST}C를 사용합니다. 계속할까요?`}
                      successText="크레딧으로 추가 기회를 신청했습니다."
                    >
                      크레딧으로 추가 ({EXTRA_TURN_CREDIT_COST}C, 보유 {user.credits}C)
                    </ActionButton>
                    {pendingPayment ? (
                      <p className="text-sm text-amber-700">
                        유료 신청이 운영자 확인 대기 중입니다.
                      </p>
                    ) : (
                      <ActionButton
                        action={requestPaidTurnAction}
                        confirm={`유료(${PAID_TURN_AMOUNT.toLocaleString()}원) 추가 기회를 신청합니다. 계속할까요?`}
                        successText="유료 신청 접수. 운영자 확인 후 순번에 편입됩니다."
                      >
                        유료로 추가 ({PAID_TURN_AMOUNT.toLocaleString()}원)
                      </ActionButton>
                    )}
                  </div>
                  <p className="text-xs text-stone-400">
                    ※ 유료 결제 금액은 홍보에 참여한 멤버들에게 크레딧으로 환원됩니다.
                  </p>
                </div>
              )}

              {/* 재대기 중(추가 기회 대기) */}
              {entry?.isBaseTurnUsed && entry.status === "WAITING" && (
                <p className="text-sm text-stone-600">
                  추가 기회를 위해 순번을 기다리는 중입니다 ({queueStatusLabel[entry.status]}).
                </p>
              )}
            </div>

            <div className="flex gap-3 text-sm">
              <Link href="/queue" className="text-primary-600 hover:underline">
                전체 순번 보기 →
              </Link>
              <Link href="/campaigns" className="text-primary-600 hover:underline">
                도울 홍보 찾기 →
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
