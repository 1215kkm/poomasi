import Link from "next/link";
import Nav from "@/components/Nav";
import ActionButton from "@/components/ActionButton";
import PriorityRequestForm from "@/components/PriorityRequestForm";
import VacationToggle from "@/components/VacationToggle";
import ProgressBar from "@/components/ProgressBar";
import Illustration from "@/components/Illustration";
import {
  CalendarIcon,
  UsersIcon,
  CoinIcon,
  ListIcon,
  SearchIcon,
  ShieldIcon,
  ArrowRightIcon,
} from "@/components/icons";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { evaluateGate, getContribution, ratePercent } from "@/lib/contribution";
import { badgeClass, memberStatusLabel, queueStatusLabel } from "@/lib/labels";
import { EXTRA_TURN_CREDIT_COST, PAID_TURN_AMOUNT } from "@/lib/constants";
import {
  deferTurnAction,
  requeueFreeAction,
  requeueWithCreditAction,
  requestPaidTurnAction,
} from "@/app/actions/turn";

const LINK_BTN = "text-sm text-stone-500 underline-offset-2 hover:text-stone-700 hover:underline";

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
    ? await prisma.queueEntry.count({
        where: { status: { not: "DONE" }, position: { lte: entry.position } },
      })
    : null;

  const contrib = isMemberActive
    ? await getContribution(user.id, user.approvedAt)
    : null;
  const gate = contrib ? evaluateGate(contrib, user.gateExempt) : null;
  const rateLow = contrib?.rate !== null && contrib !== null && contrib.rate! < 0.5;

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl space-y-5 px-4 py-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-stone-900">{user.name} 님, 반가워요</h1>
          <span className={`badge ${badgeClass(user.status)}`}>
            {memberStatusLabel[user.status]}
          </span>
        </div>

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
            {/* 핸드폰 인증 배너 */}
            {!user.phoneVerified && (
              <Link
                href="/verify-phone"
                className="flex items-center justify-between gap-3 rounded-2xl border border-primary-200 bg-primary-50/70 px-5 py-3.5 transition-colors hover:bg-primary-50"
              >
                <span className="flex items-center gap-2.5 text-sm text-stone-700">
                  <ShieldIcon className="h-5 w-5 text-primary-500" />첫 홍보 요청 전{" "}
                  <b>핸드폰 인증</b>이 필요합니다.
                </span>
                <span className="flex items-center gap-1 text-sm font-semibold text-primary-600">
                  핸드폰 인증하기 <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
            )}

            {/* 요약 카드 */}
            <div className="grid gap-4 sm:grid-cols-3">
              <SummaryCard icon={<CalendarIcon className="h-5 w-5" />} label="모집 차수" value={user.cohort?.name ?? "미배정"} />
              <SummaryCard
                icon={<UsersIcon className="h-5 w-5" />}
                label="내 순번"
                value={entry ? (entry.status === "DONE" ? "기회 사용함" : `${myPosition}번째`) : "대기열 없음"}
              />
              <SummaryCard
                icon={<CoinIcon className="h-5 w-5" />}
                label="크레딧"
                value={<span className="text-primary-600">{user.credits} C</span>}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* 내 기여도 */}
              {contrib && (
                <div className="card space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-stone-900">내 기여도</h2>
                    <VacationToggle on={user.onVacation} />
                  </div>
                  <div>
                    <p className="text-sm text-stone-500">참여율</p>
                    <p className={`text-3xl font-extrabold ${rateLow ? "text-red-600" : "text-mint-600"}`}>
                      {ratePercent(contrib.rate)}
                    </p>
                  </div>
                  <ProgressBar value={(contrib.rate ?? 0) * 100} tone={rateLow ? "red" : "mint"} />
                  <p className="text-sm text-stone-500">
                    확인 참여 {contrib.participated}/{contrib.eligibleCount}
                    <span className="mx-2 text-stone-300">|</span>
                    누적 {contrib.totalConfirmed}회
                  </p>
                  {user.onVacation && (
                    <p className="border-t border-[#f0e7e0] pt-3 text-sm text-amber-700">
                      휴면 모드 중입니다. 순번에서 제외되어 있어요.
                    </p>
                  )}
                  {gate?.blocked && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">⚠️ {gate.reason}</p>
                  )}
                  {user.gateExempt && (
                    <p className="text-xs text-primary-600">운영자 예외 허용 상태입니다.</p>
                  )}
                </div>
              )}

              {/* 내 차례 관리 */}
              <div className="card">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-bold text-stone-900">내 차례 관리</h2>
                  {entry && (
                    <span className={`badge ${badgeClass(entry.status)}`}>
                      {queueStatusLabel[entry.status]}
                    </span>
                  )}
                </div>

                {entry?.status === "ACTIVE" && !activeCampaign && (
                  <div className="flex flex-col items-center gap-4 text-center">
                    <Illustration emoji="📣" size="sm" className="w-full" />
                    <div>
                      <p className="text-lg font-bold text-stone-900">지금은 당신의 차례입니다.</p>
                      <p className="mt-1 text-sm text-stone-600">멤버들에게 알릴 홍보를 등록해보세요.</p>
                    </div>
                    <Link href="/campaigns/new" className="btn-primary w-full">홍보 요청 만들기</Link>
                    <ActionButton
                      action={deferTurnAction}
                      className={LINK_BTN}
                      confirm="다음 순번과 순서를 바꿉니다. 계속할까요?"
                    >
                      보류 · 다음 사람과 순서 바꾸기
                    </ActionButton>
                  </div>
                )}

                {activeCampaign && (
                  <div className="space-y-3">
                    <Illustration emoji="🎯" size="sm" className="w-full" />
                    <p className="text-sm text-stone-600">진행 중인 홍보가 있습니다.</p>
                    <Link href={`/campaigns/${activeCampaign.id}`} className="btn-primary w-full">
                      내 홍보 관리하기
                    </Link>
                  </div>
                )}

                {entry?.status === "WAITING" && !entry.isBaseTurnUsed && (
                  <div className="space-y-4">
                    <p className="text-sm text-stone-600">
                      순번을 기다리는 중입니다. 급하다면 <b>당겨쓰기</b>를 요청할 수 있어요.
                    </p>
                    {pendingPriority ? (
                      <p className="text-sm text-amber-700">당겨쓰기 요청이 운영자 승인 대기 중입니다.</p>
                    ) : (
                      <PriorityRequestForm />
                    )}
                    <ActionButton action={deferTurnAction} className={LINK_BTN} confirm="다음 순번과 순서를 바꿉니다. 계속할까요?">
                      보류 · 다음 사람과 순서 바꾸기
                    </ActionButton>
                  </div>
                )}

                {entry?.isBaseTurnUsed && entry.status === "DONE" && (
                  <div className="space-y-3">
                    <p className="text-sm text-stone-600">
                      기본 홍보 기회를 사용했습니다. 추가 기회를 원하면 선택하세요.
                    </p>
                    <div className="flex flex-col gap-2">
                      <ActionButton action={requeueFreeAction} className="btn-ghost w-full" successText="맨 뒤로 재대기했습니다.">
                        무료 재대기 (맨 뒤로)
                      </ActionButton>
                      <ActionButton
                        action={requeueWithCreditAction}
                        className="btn-ghost w-full"
                        confirm={`크레딧 ${EXTRA_TURN_CREDIT_COST}C를 사용합니다. 계속할까요?`}
                        successText="크레딧으로 추가 기회를 신청했습니다."
                      >
                        크레딧으로 추가 ({EXTRA_TURN_CREDIT_COST}C · 보유 {user.credits}C)
                      </ActionButton>
                      {pendingPayment ? (
                        <p className="text-sm text-amber-700">유료 신청이 운영자 확인 대기 중입니다.</p>
                      ) : (
                        <ActionButton
                          action={requestPaidTurnAction}
                          className="btn-ghost w-full"
                          confirm={`유료(${PAID_TURN_AMOUNT.toLocaleString()}원) 추가 기회를 신청합니다. 계속할까요?`}
                          successText="유료 신청 접수. 운영자 확인 후 순번에 편입됩니다."
                        >
                          유료로 추가 ({PAID_TURN_AMOUNT.toLocaleString()}원)
                        </ActionButton>
                      )}
                    </div>
                    <p className="text-xs text-stone-400">※ 유료 금액은 참여 멤버에게 크레딧으로 환원됩니다.</p>
                  </div>
                )}

                {entry?.isBaseTurnUsed && entry.status === "WAITING" && (
                  <p className="text-sm text-stone-600">
                    추가 기회를 위해 순번을 기다리는 중입니다.
                  </p>
                )}
              </div>
            </div>

            {/* 하단 퀵링크 */}
            <div className="grid gap-4 sm:grid-cols-2">
              <QuickLink href="/queue" icon={<ListIcon className="h-5 w-5" />} label="전체 순번 보기" />
              <QuickLink href="/campaigns" icon={<SearchIcon className="h-5 w-5" />} label="도울 홍보 찾기" />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="card flex items-center gap-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-500">
        {icon}
      </span>
      <div>
        <p className="text-sm text-stone-500">{label}</p>
        <p className="text-lg font-bold text-stone-900">{value}</p>
      </div>
    </div>
  );
}

function QuickLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} className="card flex items-center justify-between transition-colors hover:border-primary-200">
      <span className="flex items-center gap-3 font-medium text-stone-800">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-50 text-primary-500">{icon}</span>
        {label}
      </span>
      <ArrowRightIcon className="h-5 w-5 text-primary-400" />
    </Link>
  );
}
