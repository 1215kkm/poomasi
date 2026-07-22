"use client";

import { useFormState } from "react-dom";
import { requestPriorityAction, type FormState } from "@/app/actions/turn";
import SubmitButton from "./SubmitButton";

export default function PriorityRequestForm() {
  const [state, action] = useFormState<FormState, FormData>(
    requestPriorityAction,
    undefined,
  );
  return (
    <form action={action} className="space-y-2">
      <textarea
        name="reason"
        className="input"
        rows={2}
        placeholder="급하게 홍보가 필요한 사유를 적어주세요 (운영자 승인 후 앞순번으로 이동)"
      />
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.ok && (
        <p className="text-xs text-green-600">요청이 접수되었습니다. 운영자 승인을 기다려 주세요.</p>
      )}
      <SubmitButton className="btn-ghost">당겨쓰기 요청</SubmitButton>
    </form>
  );
}
