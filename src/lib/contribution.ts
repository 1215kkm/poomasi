import "server-only";
import { prisma } from "./db";
import {
  GATE_GRACE_ELIGIBLE,
  MIN_PARTICIPATION_RATE,
} from "./constants";

export type Contribution = {
  eligibleCount: number; // 참여할 수 있었던(마감된) 캠페인 수, 소명 불참 제외
  participated: number; // 그중 확인된 참여 수
  rate: number | null; // 참여율 (eligibleCount 0이면 null)
  totalConfirmed: number; // 전체 누적 확인 참여 수
  activeParticipating: number; // 현재 진행 중 캠페인 참여 수
};

/**
 * 한 멤버의 기여도 계산.
 * 참여율 = 확인된 참여 ÷ (마감된 · 본인 것 아님 · 승인 이후 생성 · 소명 불참 제외) 캠페인 수
 * 반려된 참여는 참여로 인정하지 않으므로 참여율이 하락한다.
 */
export async function getContribution(
  userId: string,
  approvedAt: Date | null,
): Promise<Contribution> {
  const since = approvedAt ?? new Date(0);

  const completed = await prisma.campaign.findMany({
    where: {
      status: "COMPLETED",
      ownerId: { not: userId },
      createdAt: { gte: since },
    },
    select: { id: true },
  });
  const completedIds = completed.map((c) => c.id);

  const excused = await prisma.absence.findMany({
    where: { userId, campaignId: { in: completedIds } },
    select: { campaignId: true },
  });
  const excusedSet = new Set(excused.map((a) => a.campaignId));
  const eligibleIds = completedIds.filter((id) => !excusedSet.has(id));

  const participated =
    eligibleIds.length === 0
      ? 0
      : await prisma.participation.count({
          where: {
            userId,
            confirmed: true,
            campaignId: { in: eligibleIds },
          },
        });

  const totalConfirmed = await prisma.participation.count({
    where: { userId, confirmed: true },
  });
  const activeParticipating = await prisma.participation.count({
    where: { userId, campaign: { status: "ACTIVE" }, rejected: false },
  });

  const eligibleCount = eligibleIds.length;
  const rate = eligibleCount > 0 ? participated / eligibleCount : null;

  return { eligibleCount, participated, rate, totalConfirmed, activeParticipating };
}

/** 참여율 게이트 통과 여부 판단 */
export function evaluateGate(
  c: Contribution,
  gateExempt: boolean,
): { blocked: boolean; reason?: string } {
  if (gateExempt) return { blocked: false };
  // 유예: 마감 참여가능 캠페인이 적으면(신규) 게이트 면제
  if (c.eligibleCount < GATE_GRACE_ELIGIBLE) return { blocked: false };
  if (c.rate !== null && c.rate < MIN_PARTICIPATION_RATE) {
    return {
      blocked: true,
      reason: `참여율이 낮아 홍보 요청이 제한됩니다 (현재 ${Math.round(
        c.rate * 100,
      )}%, 최소 ${Math.round(MIN_PARTICIPATION_RATE * 100)}% 필요). 다른 멤버를 먼저 도와주시거나 운영자에게 예외를 요청하세요.`,
    };
  }
  return { blocked: false };
}

export function ratePercent(rate: number | null): string {
  return rate === null ? "—" : `${Math.round(rate * 100)}%`;
}
