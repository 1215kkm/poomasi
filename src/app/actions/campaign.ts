"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { completeTurn } from "@/lib/queue";
import {
  confirmParticipation,
  distributePaymentToParticipants,
} from "@/lib/credits";
import { CREDIT_PER_PARTICIPATION } from "@/lib/constants";
import { evaluateGate, getContribution } from "@/lib/contribution";

export type FormState = { error?: string; ok?: boolean } | undefined;

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

async function requireApproved() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" && user.status !== "APPROVED") {
    return null;
  }
  return user;
}

/** 홍보 요청(캠페인) 생성 — 현재 차례(ACTIVE)인 멤버만 */
export async function createCampaignAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireApproved();
  if (!user) return { error: "승인된 멤버만 홍보를 요청할 수 있습니다." };
  if (!user.phoneVerified) {
    return { error: "홍보 요청 전 핸드폰 인증이 필요합니다. (내 현황 → 핸드폰 인증)" };
  }

  const entry = await prisma.queueEntry.findUnique({
    where: { userId: user.id },
  });
  if (!entry || entry.status !== "ACTIVE") {
    return { error: "지금은 당신의 차례가 아닙니다. 대기열을 확인해 주세요." };
  }
  const source = entry.pendingTurnSource ?? "BASE";
  if (source === "BASE" && entry.isBaseTurnUsed) {
    return { error: "기본 기회를 이미 사용했습니다. 추가 기회를 신청해 주세요." };
  }

  // 무임승차 방지 게이트: 기본/무료 차례는 최소 참여율을 요구 (크레딧/유료는 이미 보상)
  if (source === "BASE" || source === "FREE") {
    const contrib = await getContribution(user.id, user.approvedAt);
    const gate = evaluateGate(contrib, user.gateExempt);
    if (gate.blocked) return { error: gate.reason };
  }

  const existingActive = await prisma.campaign.findFirst({
    where: { ownerId: user.id, status: "ACTIVE" },
  });
  if (existingActive) {
    return { error: "이미 진행 중인 홍보가 있습니다." };
  }

  const title = str(formData.get("title"));
  const affiliation = str(formData.get("affiliation"));
  const targetUrl = str(formData.get("targetUrl"));
  const description = str(formData.get("description"));
  const actionType = str(formData.get("actionType"));
  const goalCountRaw = str(formData.get("goalCount"));
  const deadlineRaw = str(formData.get("deadline"));

  if (!title || !affiliation || !targetUrl || !description || !actionType) {
    return { error: "제목, 소속, 대상 URL, 설명, 요청 행동은 필수입니다." };
  }

  const campaign = await prisma.campaign.create({
    data: {
      ownerId: user.id,
      title,
      affiliation,
      targetUrl,
      description,
      actionType,
      goalCount: goalCountRaw ? Number(goalCountRaw) || null : null,
      deadline: deadlineRaw ? new Date(deadlineRaw) : null,
      source,
      status: "ACTIVE",
    },
  });

  // 유료 차례라면 결제 건과 캠페인 연결
  if (source === "PAID") {
    const payment = await prisma.payment.findFirst({
      where: { userId: user.id, campaignId: null, status: { in: ["PAID"] } },
      orderBy: { createdAt: "desc" },
    });
    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { campaignId: campaign.id },
      });
    }
  }

  redirect(`/campaigns/${campaign.id}`);
}

/** 홍보 참여(도움) */
export async function participateAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireApproved();
  if (!user) return { error: "승인된 멤버만 참여할 수 있습니다." };

  const campaignId = str(formData.get("campaignId"));
  const proofUrl = str(formData.get("proofUrl"));
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });
  if (!campaign || campaign.status !== "ACTIVE") {
    return { error: "참여할 수 없는 홍보입니다." };
  }
  if (campaign.ownerId === user.id) {
    return { error: "본인 홍보에는 참여할 수 없습니다." };
  }

  await prisma.participation.upsert({
    where: { campaignId_userId: { campaignId, userId: user.id } },
    create: { campaignId, userId: user.id, proofUrl: proofUrl || null },
    update: { proofUrl: proofUrl || null },
  });

  revalidatePath(`/campaigns/${campaignId}`);
  return { ok: true };
}

/** 참여 확인 → 크레딧 지급 (캠페인 오너 또는 운영자) */
export async function confirmParticipationAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const participationId = str(formData.get("participationId"));
  const p = await prisma.participation.findUnique({
    where: { id: participationId },
    include: { campaign: true },
  });
  if (!p) return;
  if (user.role !== "ADMIN" && p.campaign.ownerId !== user.id) return;

  await confirmParticipation(participationId, CREDIT_PER_PARTICIPATION);
  revalidatePath(`/campaigns/${p.campaignId}`);
}

/** 참여 반려 (성의없는/허위 참여) — 크레딧 없음, 참여율 미인정 */
export async function rejectParticipationAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const participationId = str(formData.get("participationId"));
  const p = await prisma.participation.findUnique({
    where: { id: participationId },
    include: { campaign: true },
  });
  if (!p) return;
  if (user.role !== "ADMIN" && p.campaign.ownerId !== user.id) return;

  await prisma.participation.update({
    where: { id: participationId },
    data: { rejected: true, confirmed: false },
  });
  revalidatePath(`/campaigns/${p.campaignId}`);
}

/** 홍보 완료 → 순번 넘김 (오너 또는 운영자) */
export async function completeCampaignAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const campaignId = str(formData.get("campaignId"));
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });
  if (!campaign || campaign.status !== "ACTIVE") return;
  if (user.role !== "ADMIN" && campaign.ownerId !== user.id) return;

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "COMPLETED", completedAt: new Date() },
  });

  if (campaign.source === "PAID") {
    await distributePaymentToParticipants(campaignId);
  }

  await completeTurn(campaign.ownerId);

  revalidatePath("/queue");
  revalidatePath("/campaigns");
  revalidatePath(`/campaigns/${campaignId}`);
  redirect("/dashboard");
}

/** 홍보 취소 (오너 또는 운영자) — 순번은 넘어감 */
export async function cancelCampaignAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const campaignId = str(formData.get("campaignId"));
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });
  if (!campaign || campaign.status !== "ACTIVE") return;
  if (user.role !== "ADMIN" && campaign.ownerId !== user.id) return;

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "CANCELLED" },
  });
  await completeTurn(campaign.ownerId);

  revalidatePath("/queue");
  revalidatePath("/campaigns");
  redirect("/dashboard");
}
