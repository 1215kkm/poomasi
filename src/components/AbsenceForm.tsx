"use client";

import { useFormState } from "react-dom";
import { registerAbsenceAction, type FormState } from "@/app/actions/fairness";
import SubmitButton from "./SubmitButton";

export default function AbsenceForm({
  campaignId,
  already,
}: {
  campaignId: string;
  already?: boolean;
}) {
  const [state, action] = useFormState<FormState, FormData>(
    registerAbsenceAction,
    undefined,
  );
  if (already || state?.ok) {
    return (
      <p className="text-sm text-slate-500">
        소명 불참으로 등록되었습니다. 이 홍보는 참여율에 반영되지 않습니다.
      </p>
    );
  }
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="campaignId" value={campaignId} />
      <textarea
        name="reason"
        rows={2}
        className="input"
        placeholder="개인사정으로 이번엔 참여가 어려우신가요? 사유를 남기면 참여율에서 제외됩니다."
      />
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      <SubmitButton className="btn-ghost">이번엔 불참(소명)</SubmitButton>
    </form>
  );
}
