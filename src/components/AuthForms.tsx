"use client";

import { useFormState } from "react-dom";
import Link from "next/link";
import { loginAction, registerAction, type FormState } from "@/app/actions/auth";
import SubmitButton from "./SubmitButton";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useFormState<FormState, FormData>(loginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label className="label">이메일</label>
        <input name="email" type="email" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label className="label">비밀번호</label>
        <input name="password" type="password" className="input" />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton className="btn-primary w-full">로그인</SubmitButton>
      <p className="text-center text-sm text-slate-500">
        아직 회원이 아니신가요?{" "}
        <Link href="/register" className="text-primary-600 hover:underline">
          가입하기
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useFormState<FormState, FormData>(registerAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label">이름 *</label>
        <input name="name" className="input" placeholder="홍길동" />
      </div>
      <div>
        <label className="label">이메일 *</label>
        <input name="email" type="email" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label className="label">비밀번호 * (6자 이상)</label>
        <input name="password" type="password" className="input" />
      </div>
      <div className="border-t border-slate-100 pt-4">
        <p className="mb-3 text-sm font-medium text-slate-700">
          신뢰 확인용 정보 (운영자 승인 시 검토됩니다)
        </p>
        <div className="space-y-4">
          <div>
            <label className="label">소속 / 브랜드 / 조직명 *</label>
            <input name="affiliation" className="input" placeholder="예: 하나공방 (수제 캔들)" />
          </div>
          <div>
            <label className="label">대표 SNS 실계정 URL *</label>
            <input name="snsUrl" className="input" placeholder="https://instagram.com/..." />
          </div>
          <div>
            <label className="label">사업자등록번호 (선택)</label>
            <input name="businessNo" className="input" placeholder="123-45-67890" />
          </div>
          <div>
            <label className="label">초대코드 (있으면 입력)</label>
            <input name="inviteCode" className="input" placeholder="예: WELCOME2026" />
          </div>
        </div>
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton className="btn-primary w-full">가입 신청</SubmitButton>
      <p className="text-center text-sm text-slate-500">
        이미 회원이신가요?{" "}
        <Link href="/login" className="text-primary-600 hover:underline">
          로그인
        </Link>
      </p>
    </form>
  );
}
