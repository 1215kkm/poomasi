import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import ParticipateForm from "@/components/ParticipateForm";
import AbsenceForm from "@/components/AbsenceForm";
import SubmitButton from "@/components/SubmitButton";
import ProgressBar from "@/components/ProgressBar";
import Illustration from "@/components/Illustration";
import { LinkIcon, ChatIcon, DocIcon } from "@/components/icons";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  badgeClass,
  campaignStatusLabel,
  paymentStatusLabel,
  turnSourceLabel,
} from "@/lib/labels";
import { CREDIT_PER_PARTICIPATION } from "@/lib/constants";
import {
  cancelCampaignAction,
  completeCampaignAction,
  confirmParticipationAction,
  rejectParticipationAction,
} from "@/app/actions/campaign";

export default async function CampaignDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const me = await requireUser();
  const campaign = await prisma.campaign.findUnique({
    where: { id: params.id },
    include: {
      owner: { select: { id: true, name: true } },
      payment: true,
      participations: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true } } },
      },
      absences: { include: { user: { select: { id: true, name: true } } } },
    },
  });
  if (!campaign) notFound();

  const isOwner = campaign.owner.id === me.id;
  const isAdmin = me.role === "ADMIN";
  const canManage = isOwner || isAdmin;
  const isApproved = me.status === "APPROVED" || isAdmin;
  const myParticipation = campaign.participations.find((p) => p.user.id === me.id);
  const myAbsence = campaign.absences.find((a) => a.user.id === me.id);
  const confirmedCount = campaign.participations.filter((p) => p.confirmed).length;
  const goal = campaign.goalCount ?? 10;
  const pct = Math.min(100, Math.round((campaign.participations.length / goal) * 100));

  const canParticipate = !isOwner && campaign.status === "ACTIVE" && isApproved;
  const showOwnerActions = canManage && campaign.status === "ACTIVE";

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* 헤더 */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">{campaign.title}</h1>
              <span className={`badge ${badgeClass(campaign.status)}`}>{campaignStatusLabel[campaign.status]}</span>
              <span className="badge bg-stone-100 text-stone-600">{turnSourceLabel[campaign.source]}</span>
            </div>
            <p className="mt-1.5 text-stone-600">{campaign.owner.name} · {campaign.affiliation}</p>
          </div>
          <Illustration emoji="🕯️" size="sm" className="hidden w-32 shrink-0 sm:grid" />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* 좌: 상세 */}
          <div className="card space-y-5">
            <DetailRow icon={<LinkIcon className="h-5 w-5" />} label="홍보 대상 URL">
              <a href={campaign.targetUrl} target="_blank" rel="noopener noreferrer" className="break-all text-sm text-primary-600 hover:underline">
                {campaign.targetUrl}
              </a>
            </DetailRow>
            <DetailRow icon={<ChatIcon className="h-5 w-5" />} label="요청 행동">
              <div className="flex flex-wrap gap-1.5">
                {campaign.actionType.split(",").map((a) => (
                  <span key={a} className="badge bg-primary-50 text-primary-600">{a.trim()}</span>
                ))}
              </div>
            </DetailRow>
            <DetailRow icon={<DocIcon className="h-5 w-5" />} label="설명">
              <p className="whitespace-pre-wrap text-sm text-stone-600">{campaign.description}</p>
            </DetailRow>
            <div className="border-t border-[#f4ece4] pt-4">
              <div className="flex items-center gap-5 text-sm">
                <Stat label="참여" value={`${campaign.participations.length}명`} />
                <span className="text-stone-200">|</span>
                <Stat label="확인됨" value={`${confirmedCount}명`} />
                <span className="text-stone-200">|</span>
                <Stat label="목표" value={`${goal}명`} />
                <div className="ml-auto flex flex-1 items-center gap-2">
                  <ProgressBar value={pct} tone="mint" />
                  <span className="text-sm font-semibold text-mint-600">{pct}%</span>
                </div>
              </div>
            </div>

            {campaign.payment && (
              <div className="rounded-xl bg-stone-50 p-3 text-sm text-stone-600">
                유료 홍보 · {campaign.payment.amount.toLocaleString()}원 ·{" "}
                <span className={`badge ${badgeClass(campaign.payment.status)}`}>{paymentStatusLabel[campaign.payment.status]}</span>
                <p className="mt-1 text-xs text-stone-400">완료 시 결제 금액이 참여 멤버에게 크레딧으로 분배됩니다.</p>
              </div>
            )}
          </div>

          {/* 우: 참여 / 관리 */}
          <div className="space-y-4">
            {canParticipate && (
              <div className="card space-y-4">
                <div>
                  <h2 className="font-bold text-stone-900">이 홍보 돕기</h2>
                  <p className="mt-1 text-sm text-stone-600">게시물을 확인하고 참여 인증 링크를 제출해주세요.</p>
                </div>
                <ParticipateForm campaignId={campaign.id} alreadyJoined={Boolean(myParticipation)} currentProof={myParticipation?.proofUrl} />
                {!myParticipation?.confirmed && (
                  <div className="border-t border-[#f0e7e0] pt-4">
                    <p className="font-semibold text-stone-800">개인사정으로 참여가 어렵다면</p>
                    <p className="mb-2 text-sm text-stone-500">사유를 남겨주시면 다음 기회에 다시 함께할 수 있어요.</p>
                    <AbsenceForm campaignId={campaign.id} already={Boolean(myAbsence)} />
                  </div>
                )}
              </div>
            )}

            {showOwnerActions && (
              <div className="card space-y-3">
                <h2 className="font-bold text-stone-900">홍보 관리</h2>
                <p className="text-sm text-stone-600">참여를 확인하고, 마무리되면 순번을 넘겨주세요.</p>
                <form action={completeCampaignAction}>
                  <input type="hidden" name="campaignId" value={campaign.id} />
                  <SubmitButton className="btn-primary w-full">홍보 완료 (순번 넘기기)</SubmitButton>
                </form>
                <form action={cancelCampaignAction}>
                  <input type="hidden" name="campaignId" value={campaign.id} />
                  <SubmitButton className="btn-ghost w-full">홍보 취소</SubmitButton>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* 참여자 관리 (오너/운영자) */}
        {canManage && (
          <div className="card mt-4 space-y-4">
            <h2 className="font-bold text-stone-900">참여자 관리 ({campaign.participations.length})</h2>
            {campaign.participations.length === 0 && (
              <p className="text-sm text-stone-500">아직 참여자가 없습니다.</p>
            )}
            <ul className="divide-y divide-[#f4ece4]">
              {campaign.participations.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-stone-800">{p.user.name}</p>
                    {p.proofUrl && (
                      <a href={p.proofUrl} target="_blank" rel="noopener noreferrer" className="block truncate text-xs text-primary-600 hover:underline">
                        {p.proofUrl}
                      </a>
                    )}
                  </div>
                  {p.confirmed ? (
                    <span className="badge bg-green-100 text-green-700">확인됨</span>
                  ) : p.rejected ? (
                    <span className="badge bg-red-100 text-red-700">반려됨</span>
                  ) : (
                    campaign.status === "ACTIVE" && (
                      <div className="flex gap-2">
                        <form action={confirmParticipationAction}>
                          <input type="hidden" name="participationId" value={p.id} />
                          <SubmitButton className="btn-ghost">확인 (+{CREDIT_PER_PARTICIPATION}C)</SubmitButton>
                        </form>
                        <form action={rejectParticipationAction}>
                          <input type="hidden" name="participationId" value={p.id} />
                          <SubmitButton className="btn-ghost">반려</SubmitButton>
                        </form>
                      </div>
                    )
                  )}
                </li>
              ))}
            </ul>
            {campaign.absences.length > 0 && (
              <div className="border-t border-[#f4ece4] pt-3">
                <p className="mb-1 text-xs font-medium text-stone-500">소명 불참 ({campaign.absences.length})</p>
                <ul className="space-y-1">
                  {campaign.absences.map((a) => (
                    <li key={a.id} className="text-xs text-stone-500">{a.user.name} — {a.reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function DetailRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-500">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="mb-1 font-semibold text-stone-800">{label}</p>
        {children}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-stone-400">{label}</p>
      <p className="font-bold text-stone-800">{value}</p>
    </div>
  );
}
