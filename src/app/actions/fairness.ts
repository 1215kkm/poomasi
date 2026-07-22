"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { setVacation } from "@/lib/queue";
import {
  ABSENCE_WINDOW_DAYS,
  MAX_ABSENCES_PER_WINDOW,
} from "@/lib/constants";

export type FormState = { error?: string; ok?: boolean } | undefined;

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

/** 소명 불참 등록 — 개인사정으로 이번 캠페인 참여 불가 (참여율에서 제외) */
export async function registerAbsenceAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" && user.status !== "APPROVED") {
    return { error: "승인된 멤버만 가능합니다." };
  }

  const campaignId = str(formData.get("campaignId"));
  const reason = str(formData.get("reason"));
  if (!reason) return { error: "불참 사유를 입력해 주세요." };

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });
  if (!campaign || campaign.status !== "ACTIVE") {
    return { error: "진행 중인 홍보에만 등록할 수 있습니다." };
  }
  if (campaign.ownerId === user.id) {
    return { error: "본인 홍보입니다." };
  }

  const already = await prisma.participation.findUnique({
    where: { campaignId_userId: { campaignId, userId: user.id } },
  });
  if (already && already.confirmed) {
    return { error: "이미 참여하신 홍보입니다." };
  }

  const windowStart = new Date(
    Date.now() - ABSENCE_WINDOW_DAYS * 24 * 60 * 60 * 1000,
  );
  const recent = await prisma.absence.count({
    where: { userId: user.id, createdAt: { gte: windowStart } },
  });
  if (recent >= MAX_ABSENCES_PER_WINDOW) {
    return {
      error: `최근 ${ABSENCE_WINDOW_DAYS}일 소명 불참 한도(${MAX_ABSENCES_PER_WINDOW}회)를 초과했습니다.`,
    };
  }

  await prisma.absence.upsert({
    where: { userId_campaignId: { userId: user.id, campaignId } },
    create: { userId: user.id, campaignId, reason },
    update: { reason },
  });
  revalidatePath(`/campaigns/${campaignId}`);
  return { ok: true };
}

/** 휴면 모드 토글 */
export async function setVacationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const on = str(formData.get("on")) === "true";
  await setVacation(user.id, on);
  revalidatePath("/dashboard");
  revalidatePath("/queue");
  revalidatePath("/me");
  return { ok: true };
}

/** (운영자) 참여율 게이트 예외 토글 */
export async function toggleGateExemptAction(formData: FormData) {
  const admin = await getSessionUser();
  if (!admin) redirect("/login");
  if (admin.role !== "ADMIN") redirect("/dashboard");

  const userId = str(formData.get("userId"));
  const value = str(formData.get("value")) === "true";
  await prisma.user.update({
    where: { id: userId },
    data: { gateExempt: value },
  });
  revalidatePath("/admin/members");
}
