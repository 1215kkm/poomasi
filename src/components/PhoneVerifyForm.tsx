"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import {
  sendPhoneCodeAction,
  verifyPhoneCodeAction,
  type PhoneState,
} from "@/app/actions/phone";
import SubmitButton from "./SubmitButton";

export default function PhoneVerifyForm({ next }: { next?: string }) {
  const router = useRouter();
  const [sendState, sendAction] = useFormState<PhoneState, FormData>(
    sendPhoneCodeAction,
    undefined,
  );
  const [verifyState, verifyAction] = useFormState<PhoneState, FormData>(
    verifyPhoneCodeAction,
    undefined,
  );

  const [step, setStep] = useState<"phone" | "code">("phone");
  useEffect(() => {
    if (sendState?.sent) setStep("code");
  }, [sendState]);
  useEffect(() => {
    if (verifyState?.ok) {
      router.push(next || "/dashboard");
      router.refresh();
    }
  }, [verifyState, router, next]);

  return (
    <div className="space-y-5">
      {/* 1단계: 번호 입력 & 발송 */}
      <form action={sendAction} className="space-y-3">
        <div>
          <label className="label">휴대폰 번호</label>
          <input
            name="phone"
            className="input"
            placeholder="010-1234-5678"
            disabled={step === "code"}
          />
        </div>
        {sendState?.error && <p className="text-sm text-red-600">{sendState.error}</p>}
        <SubmitButton className="btn-ghost">
          {step === "code" ? "인증번호 재발송" : "인증번호 받기"}
        </SubmitButton>
      </form>

      {sendState?.devCode && (
        <div className="rounded-lg border border-dashed border-amber-400 bg-amber-50 p-3 text-sm text-amber-800">
          <b>[개발용]</b> 실제 문자 발송 대신 표시합니다. 인증번호:{" "}
          <span className="font-mono text-base font-bold">{sendState.devCode}</span>
        </div>
      )}

      {/* 2단계: 코드 입력 & 확인 */}
      {step === "code" && (
        <form action={verifyAction} className="space-y-3 border-t border-stone-100 pt-4">
          <div>
            <label className="label">인증번호 6자리</label>
            <input
              name="code"
              inputMode="numeric"
              maxLength={6}
              className="input tracking-widest"
              placeholder="000000"
            />
          </div>
          {verifyState?.error && (
            <p className="text-sm text-red-600">{verifyState.error}</p>
          )}
          {verifyState?.ok && (
            <p className="text-sm text-green-600">인증 완료! 이동 중...</p>
          )}
          <SubmitButton className="btn-primary w-full">인증 확인</SubmitButton>
        </form>
      )}
    </div>
  );
}
