"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";

export type FormState = { error?: string } | undefined;

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

export async function registerAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  const name = str(formData.get("name"));
  const affiliation = str(formData.get("affiliation"));
  const businessNo = str(formData.get("businessNo"));
  const snsUrl = str(formData.get("snsUrl"));
  const inviteCode = str(formData.get("inviteCode"));

  if (!email || !password || !name || !affiliation || !snsUrl) {
    return { error: "필수 항목(이메일, 비밀번호, 이름, 소속, SNS)을 모두 입력해 주세요." };
  }
  if (password.length < 6) {
    return { error: "비밀번호는 6자 이상이어야 합니다." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "이미 가입된 이메일입니다." };
  }

  let inviteCodeId: string | undefined;
  if (inviteCode) {
    const invite = await prisma.inviteCode.findUnique({
      where: { code: inviteCode },
      include: { usedBy: true },
    });
    if (!invite || invite.usedBy) {
      return { error: "유효하지 않거나 이미 사용된 초대코드입니다." };
    }
    if (invite.expiresAt && invite.expiresAt < new Date()) {
      return { error: "만료된 초대코드입니다." };
    }
    inviteCodeId = invite.id;
  }

  await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      name,
      affiliation,
      businessNo: businessNo || null,
      snsUrl,
      inviteCodeId,
      status: "PENDING",
    },
  });

  redirect("/login?registered=1");
}

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  const next = str(formData.get("next")) || "/dashboard";

  if (!email || !password) {
    return { error: "이메일과 비밀번호를 입력해 주세요." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };
  }

  await createSession(user.id, user.role);
  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function logoutAction(): Promise<void> {
  destroySession();
  redirect("/login");
}
