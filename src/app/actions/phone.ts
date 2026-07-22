"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { isMockSms, normalizePhone, sendSms } from "@/lib/sms";
import { OTP_MAX_ATTEMPTS, OTP_TTL_MINUTES } from "@/lib/constants";

export type PhoneState =
  | { error?: string; ok?: boolean; sent?: boolean; devCode?: string }
  | undefined;

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

/** 인증코드 발송 */
export async function sendPhoneCodeAction(
  _prev: PhoneState,
  formData: FormData,
): Promise<PhoneState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.phoneVerified) return { error: "이미 인증된 계정입니다." };

  const phone = normalizePhone(str(formData.get("phone")));
  if (!phone) {
    return { error: "올바른 휴대폰 번호를 입력해 주세요. (예: 010-1234-5678)" };
  }

  // 다계정 방지: 다른 계정이 이미 이 번호로 인증했는지 확인
  const taken = await prisma.user.findFirst({
    where: { phone, phoneVerified: true, NOT: { id: user.id } },
  });
  if (taken) {
    return { error: "이미 다른 계정에서 사용 중인 번호입니다." };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.phoneVerification.upsert({
    where: { userId: user.id },
    create: { userId: user.id, phone, code, expiresAt, attempts: 0 },
    update: { phone, code, expiresAt, attempts: 0, verifiedAt: null },
  });

  await sendSms(
    phone,
    `[마케팅 품앗이] 인증번호 ${code} (${OTP_TTL_MINUTES}분 내 입력)`,
  );

  return {
    ok: true,
    sent: true,
    devCode: isMockSms() ? code : undefined,
  };
}

/** 인증코드 확인 */
export async function verifyPhoneCodeAction(
  _prev: PhoneState,
  formData: FormData,
): Promise<PhoneState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.phoneVerified) return { ok: true };

  const input = str(formData.get("code"));
  const pv = await prisma.phoneVerification.findUnique({
    where: { userId: user.id },
  });
  if (!pv) return { error: "먼저 인증번호를 발송해 주세요.", sent: false };
  if (pv.expiresAt < new Date()) {
    return { error: "인증번호가 만료되었습니다. 다시 발송해 주세요.", sent: true };
  }
  if (pv.attempts >= OTP_MAX_ATTEMPTS) {
    return { error: "입력 횟수를 초과했습니다. 다시 발송해 주세요.", sent: true };
  }
  if (pv.code !== input) {
    await prisma.phoneVerification.update({
      where: { userId: user.id },
      data: { attempts: { increment: 1 } },
    });
    const left = OTP_MAX_ATTEMPTS - (pv.attempts + 1);
    return { error: `인증번호가 일치하지 않습니다. (남은 시도 ${left}회)`, sent: true };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        phone: pv.phone,
        phoneVerified: true,
        phoneVerifiedAt: new Date(),
      },
    });
  } catch {
    return { error: "이미 다른 계정에서 사용 중인 번호입니다.", sent: true };
  }
  await prisma.phoneVerification.update({
    where: { userId: user.id },
    data: { verifiedAt: new Date() },
  });

  revalidatePath("/dashboard");
  revalidatePath("/me");
  return { ok: true };
}
