"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { deferTurn, requeueAtBack } from "@/lib/queue";
import { spendCredits } from "@/lib/credits";
import {
  EXTRA_TURN_CREDIT_COST,
  PAID_TURN_AMOUNT,
} from "@/lib/constants";

export type FormState = { error?: string; ok?: boolean } | undefined;

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

async function approvedUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" && user.status !== "APPROVED") return null;
  return user;
}

/** 보류: 다음 순번과 순서 맞바꾸기 */
export async function deferTurnAction(
  _prev?: FormState,
  _formData?: FormData,
): Promise<FormState> {
  const user = await approvedUser();
  if (!user) return { error: "승인된 멤버만 가능합니다." };
  try {
    await deferTurn(user.id);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "보류에 실패했습니다." };
  }
  revalidatePath("/queue");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** 무료 재사용: 순번 맨 뒤로 밀림 */
export async function requeueFreeAction(
  _prev?: FormState,
  _formData?: FormData,
): Promise<FormState> {
  const user = await approvedUser();
  if (!user) return { error: "승인된 멤버만 가능합니다." };
  const entry = await prisma.queueEntry.findUnique({
    where: { userId: user.id },
  });
  if (!entry?.isBaseTurnUsed) {
    return { error: "기본 기회를 먼저 사용한 뒤 이용할 수 있습니다." };
  }
  await requeueAtBack(user.id, "FREE");
  revalidatePath("/queue");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** 크레딧으로 추가 기회 */
export async function requeueWithCreditAction(
  _prev?: FormState,
  _formData?: FormData,
): Promise<FormState> {
  const user = await approvedUser();
  if (!user) return { error: "승인된 멤버만 가능합니다." };
  const entry = await prisma.queueEntry.findUnique({
    where: { userId: user.id },
  });
  if (!entry?.isBaseTurnUsed) {
    return { error: "기본 기회를 먼저 사용한 뒤 이용할 수 있습니다." };
  }
  try {
    await spendCredits(user.id, EXTRA_TURN_CREDIT_COST, "추가 기회 사용(크레딧)");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "크레딧이 부족합니다." };
  }
  await requeueAtBack(user.id, "CREDIT");
  revalidatePath("/queue");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** 유료 추가 기회 신청 → 결제(PENDING) 생성, 운영자 확인 대기 */
export async function requestPaidTurnAction(
  _prev?: FormState,
  _formData?: FormData,
): Promise<FormState> {
  const user = await approvedUser();
  if (!user) return { error: "승인된 멤버만 가능합니다." };
  const pending = await prisma.payment.findFirst({
    where: { userId: user.id, status: "PENDING" },
  });
  if (pending) {
    return { error: "이미 확인 대기 중인 유료 신청이 있습니다." };
  }
  await prisma.payment.create({
    data: { userId: user.id, amount: PAID_TURN_AMOUNT, status: "PENDING" },
  });
  revalidatePath("/dashboard");
  return { ok: true };
}

/** 당겨쓰기(우선) 공식 요청 */
export async function requestPriorityAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await approvedUser();
  if (!user) return { error: "승인된 멤버만 가능합니다." };
  const reason = str(formData.get("reason"));
  if (!reason) return { error: "요청 사유를 입력해 주세요." };

  const entry = await prisma.queueEntry.findUnique({
    where: { userId: user.id },
  });
  if (!entry || entry.isBaseTurnUsed) {
    return { error: "기본 기회를 아직 쓰지 않은 대기 멤버만 요청할 수 있습니다." };
  }
  const existing = await prisma.priorityRequest.findFirst({
    where: { userId: user.id, status: "PENDING" },
  });
  if (existing) {
    return { error: "이미 대기 중인 우선 요청이 있습니다." };
  }
  await prisma.priorityRequest.create({
    data: { userId: user.id, reason },
  });
  revalidatePath("/queue");
  revalidatePath("/admin/requests");
  return { ok: true };
}
