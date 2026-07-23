"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import Link from "next/link";
import { loginAction, registerAction, type FormState } from "@/app/actions/auth";
import SubmitButton from "./SubmitButton";
import { EyeIcon, EyeOffIcon } from "./icons";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useFormState<FormState, FormData>(loginAction, undefined);
  return (
    <form action={action} className="space-y-3">
      {next && <input type="hidden" name="next" value={next} />}
      <input name="email" type="email" className="input" placeholder="이메일" />
      <input name="password" type="password" className="input" placeholder="비밀번호" />
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton className="btn-primary w-full">로그인</SubmitButton>
      <p className="pt-1 text-center text-sm text-stone-500">
        아직 회원이 아니신가요?{" "}
        <Link href="/register" className="font-semibold text-primary-600 hover:underline">
          가입하기
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useFormState<FormState, FormData>(registerAction, undefined);
  const [showPw, setShowPw] = useState(false);
  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-8 md:grid-cols-2">
        {/* 기본 정보 */}
        <div className="space-y-4">
          <p className="text-sm font-bold text-stone-800">기본 정보</p>
          <div>
            <label className="label">이름 *</label>
            <input name="name" className="input" placeholder="이름을 입력하세요" />
          </div>
          <div>
            <label className="label">이메일 *</label>
            <input name="email" type="email" className="input" placeholder="이메일을 입력하세요" />
          </div>
          <div>
            <label className="label">비밀번호 *</label>
            <div className="relative">
              <input
                name="password"
                type={showPw ? "text" : "password"}
                className="input pr-11"
                placeholder="비밀번호를 입력하세요"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "비밀번호 숨기기" : "비밀번호 보기"}
                className="absolute inset-y-0 right-3 flex items-center text-stone-400 hover:text-stone-600"
              >
                {showPw ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
            <p className="mt-1 text-xs text-stone-400">6자 이상</p>
          </div>
        </div>

        {/* 신뢰 확인용 정보 */}
        <div className="space-y-4">
          <div>
            <p className="text-sm font-bold text-stone-800">신뢰 확인용 정보</p>
            <p className="text-xs text-stone-400">운영자 승인 시 검토됩니다</p>
          </div>
          <div>
            <label className="label">소속·브랜드·조직명 *</label>
            <input name="affiliation" className="input" placeholder="하나공방 (수제 캔들)" />
          </div>
          <div>
            <label className="label">대표 SNS 실계정 URL *</label>
            <input name="snsUrl" className="input" placeholder="instagram.com/..." />
          </div>
          <div>
            <label className="label">사업자등록번호 (선택)</label>
            <input name="businessNo" className="input" placeholder="'-' 없이 숫자만 입력하세요" />
          </div>
          <div>
            <label className="label">초대코드</label>
            <input name="inviteCode" className="input" placeholder="예: WELCOME2026" />
          </div>
        </div>
      </div>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton className="btn-primary w-full py-3 text-base">가입 신청</SubmitButton>
      <p className="text-center text-sm text-stone-500">
        이미 회원이신가요?{" "}
        <Link href="/login" className="font-semibold text-primary-600 hover:underline">
          로그인
        </Link>
      </p>
    </form>
  );
}
