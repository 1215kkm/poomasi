import "server-only";
import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "./db";
import { PAID_WON_PER_CREDIT } from "./constants";

type Tx = Prisma.TransactionClient | PrismaClient;

/** 크레딧 적립 (+) — 원장 기록 + 잔액 갱신 */
export async function grantCredits(
  tx: Tx,
  userId: string,
  amount: number,
  reason: string,
  campaignId?: string,
) {
  if (amount <= 0) return;
  await tx.creditTransaction.create({
    data: { userId, amount, reason, campaignId },
  });
  await tx.user.update({
    where: { id: userId },
    data: { credits: { increment: amount } },
  });
}

/** 크레딧 사용 (-) — 잔액 부족 시 예외 */
export async function spendCredits(
  userId: string,
  amount: number,
  reason: string,
) {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user || user.credits < amount) {
      throw new Error("크레딧이 부족합니다.");
    }
    await tx.creditTransaction.create({
      data: { userId, amount: -amount, reason },
    });
    await tx.user.update({
      where: { id: userId },
      data: { credits: { decrement: amount } },
    });
  });
}

/**
 * 참여 확인 → 도운 멤버에게 크레딧 지급.
 * 캠페인 오너 또는 운영자만 호출하도록 호출부에서 권한 확인.
 */
export async function confirmParticipation(
  participationId: string,
  creditAmount: number,
) {
  await prisma.$transaction(async (tx) => {
    const p = await tx.participation.findUnique({
      where: { id: participationId },
    });
    if (!p || p.confirmed) return;
    await tx.participation.update({
      where: { id: participationId },
      data: { confirmed: true },
    });
    await grantCredits(
      tx,
      p.userId,
      creditAmount,
      "홍보 참여 확인",
      p.campaignId,
    );
  });
}

/**
 * 유료 캠페인 완료 시 결제액을 확인된 참여자에게 크레딧으로 균등 분배.
 * (유료를 멤버에게 환원하는 정책)
 */
export async function distributePaymentToParticipants(campaignId: string) {
  await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { campaignId } });
    if (!payment || payment.status !== "PAID") return;

    const participants = await tx.participation.findMany({
      where: { campaignId, confirmed: true },
    });
    if (participants.length > 0) {
      // 결제 금액(원)을 크레딧으로 환산 후 참여자에게 균등 분배
      const totalCredits = Math.floor(payment.amount / PAID_WON_PER_CREDIT);
      const share = Math.floor(totalCredits / participants.length);
      for (const p of participants) {
        await grantCredits(tx, p.userId, share, "유료 홍보 분배", campaignId);
      }
    }
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: "DISTRIBUTED" },
    });
  });
}
