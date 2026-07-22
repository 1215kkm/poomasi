import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import ParticipateForm from "@/components/ParticipateForm";
import SubmitButton from "@/components/SubmitButton";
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
    },
  });
  if (!campaign) notFound();

  const isOwner = campaign.owner.id === me.id;
  const isAdmin = me.role === "ADMIN";
  const canManage = isOwner || isAdmin;
  const isApproved = me.status === "APPROVED" || isAdmin;
  const myParticipation = campaign.participations.find((p) => p.user.id === me.id);
  const confirmedCount = campaign.participations.filter((p) => p.confirmed).length;

  return (
    <div>
      <Nav />
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{campaign.title}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {campaign.owner.name} · {campaign.affiliation}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={`badge ${badgeClass(campaign.status)}`}>
              {campaignStatusLabel[campaign.status]}
            </span>
            <span className="badge bg-slate-100 text-slate-600">
              {turnSourceLabel[campaign.source]}
            </span>
          </div>
        </div>

        <div className="card space-y-3">
          <div>
            <p className="label">홍보 대상</p>
            <a
              href={campaign.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-sm text-primary-600 hover:underline"
            >
              {campaign.targetUrl}
            </a>
          </div>
          <div>
            <p className="label">요청 행동</p>
            <p className="text-sm text-slate-700">{campaign.actionType}</p>
          </div>
          <div>
            <p className="label">설명</p>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{campaign.description}</p>
          </div>
          <div className="flex gap-6 text-sm text-slate-500">
            <span>참여 {campaign.participations.length}명</span>
            <span>확인됨 {confirmedCount}명</span>
            {campaign.goalCount && <span>목표 {campaign.goalCount}명</span>}
          </div>
        </div>

        {/* 유료 결제 정보 */}
        {campaign.payment && (
          <div className="card bg-slate-50">
            <p className="text-sm text-slate-600">
              유료 홍보 · {campaign.payment.amount.toLocaleString()}원 ·{" "}
              <span className={`badge ${badgeClass(campaign.payment.status)}`}>
                {paymentStatusLabel[campaign.payment.status]}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              완료 시 결제 금액이 참여 멤버에게 크레딧으로 분배됩니다.
            </p>
          </div>
        )}

        {/* 참여(도움) 폼 */}
        {!isOwner && campaign.status === "ACTIVE" && isApproved && (
          <div className="card">
            <h2 className="mb-3 font-semibold text-slate-900">이 홍보 돕기</h2>
            <ParticipateForm
              campaignId={campaign.id}
              alreadyJoined={Boolean(myParticipation)}
              currentProof={myParticipation?.proofUrl}
            />
          </div>
        )}

        {/* 오너/운영자 관리 */}
        {canManage && (
          <div className="card space-y-4">
            <h2 className="font-semibold text-slate-900">참여자 관리</h2>
            {campaign.participations.length === 0 && (
              <p className="text-sm text-slate-500">아직 참여자가 없습니다.</p>
            )}
            <ul className="divide-y divide-slate-100">
              {campaign.participations.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">{p.user.name}</p>
                    {p.proofUrl && (
                      <a
                        href={p.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate text-xs text-primary-600 hover:underline"
                      >
                        {p.proofUrl}
                      </a>
                    )}
                  </div>
                  {p.confirmed ? (
                    <span className="badge bg-green-100 text-green-700">확인됨</span>
                  ) : (
                    campaign.status === "ACTIVE" && (
                      <form action={confirmParticipationAction}>
                        <input type="hidden" name="participationId" value={p.id} />
                        <SubmitButton className="btn-ghost">
                          확인 (+{CREDIT_PER_PARTICIPATION}C)
                        </SubmitButton>
                      </form>
                    )
                  )}
                </li>
              ))}
            </ul>

            {campaign.status === "ACTIVE" && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <form action={completeCampaignAction}>
                  <input type="hidden" name="campaignId" value={campaign.id} />
                  <SubmitButton className="btn-primary">홍보 완료 (순번 넘기기)</SubmitButton>
                </form>
                <form action={cancelCampaignAction}>
                  <input type="hidden" name="campaignId" value={campaign.id} />
                  <SubmitButton className="btn-danger">취소</SubmitButton>
                </form>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
