"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureQueued, moveBehindActive, requeueAtBack } from "@/lib/queue";

export type FormState = { error?: string; ok?: boolean } | undefined;

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

async function requireAdminUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

/** 회원 승인 → 대기열 편입 */
export async function approveMemberAction(formData: FormData) {
  await requireAdminUser();
  const userId = str(formData.get("userId"));
  const cohortId = str(formData.get("cohortId"));

  await prisma.user.update({
    where: { id: userId },
    data: {
      status: "APPROVED",
      approvedAt: new Date(),
      ...(cohortId ? { cohortId } : {}),
    },
  });
  await ensureQueued(userId);
  revalidatePath("/admin/members");
  revalidatePath("/queue");
}

export async function rejectMemberAction(formData: FormData) {
  await requireAdminUser();
  const userId = str(formData.get("userId"));
  await prisma.user.update({
    where: { id: userId },
    data: { status: "REJECTED" },
  });
  revalidatePath("/admin/members");
}

export async function assignCohortAction(formData: FormData) {
  await requireAdminUser();
  const userId = str(formData.get("userId"));
  const cohortId = str(formData.get("cohortId"));
  await prisma.user.update({
    where: { id: userId },
    data: { cohortId: cohortId || null },
  });
  revalidatePath("/admin/members");
}

export async function createCohortAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdminUser();
  const name = str(formData.get("name"));
  const orderRaw = str(formData.get("order"));
  const order = Number(orderRaw);
  if (!name || !orderRaw || Number.isNaN(order)) {
    return { error: "차수 이름과 순서(숫자)를 입력해 주세요." };
  }
  const dup = await prisma.cohort.findUnique({ where: { order } });
  if (dup) return { error: "이미 존재하는 순서 값입니다." };
  await prisma.cohort.create({ data: { name, order } });
  revalidatePath("/admin/cohorts");
  return { ok: true };
}

function randomCode(): string {
  return (
    "PM" +
    Math.random().toString(36).slice(2, 8).toUpperCase()
  );
}

export async function createInviteAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireAdminUser();
  let code = str(formData.get("code")).toUpperCase();
  if (!code) code = randomCode();
  const dup = await prisma.inviteCode.findUnique({ where: { code } });
  if (dup) return { error: "이미 존재하는 코드입니다. 다른 코드를 입력해 주세요." };
  await prisma.inviteCode.create({
    data: { code, createdById: admin.id },
  });
  revalidatePath("/admin/invites");
  return { ok: true };
}

/** 당겨쓰기 우선요청 처리 */
export async function decidePriorityAction(formData: FormData) {
  await requireAdminUser();
  const requestId = str(formData.get("requestId"));
  const decision = str(formData.get("decision")); // approve | reject

  const req = await prisma.priorityRequest.findUnique({
    where: { id: requestId },
  });
  if (!req || req.status !== "PENDING") return;

  if (decision === "approve") {
    await prisma.priorityRequest.update({
      where: { id: requestId },
      data: { status: "APPROVED", decidedAt: new Date() },
    });
    await moveBehindActive(req.userId);
    await prisma.queueEntry.update({
      where: { userId: req.userId },
      data: { pendingTurnSource: "PRIORITY" },
    });
  } else {
    await prisma.priorityRequest.update({
      where: { id: requestId },
      data: { status: "REJECTED", decidedAt: new Date() },
    });
  }
  revalidatePath("/admin/requests");
  revalidatePath("/queue");
}

/** 유료 결제 확인 → 추가 기회 대기열 편입 */
export async function confirmPaymentAction(formData: FormData) {
  await requireAdminUser();
  const paymentId = str(formData.get("paymentId"));
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.status !== "PENDING") return;

  await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "PAID" },
  });
  await requeueAtBack(payment.userId, "PAID");
  revalidatePath("/admin/requests");
  revalidatePath("/queue");
}
