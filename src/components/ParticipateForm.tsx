"use client";

import { useFormState } from "react-dom";
import { participateAction, type FormState } from "@/app/actions/campaign";
import SubmitButton from "./SubmitButton";

export default function ParticipateForm({
  campaignId,
  alreadyJoined,
  currentProof,
}: {
  campaignId: string;
  alreadyJoined: boolean;
  currentProof?: string | null;
}) {
  const [state, action] = useFormState<FormState, FormData>(
    participateAction,
    undefined,
  );
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="campaignId" value={campaignId} />
      <div>
        <label className="label">참여 인증 링크 (선택)</label>
        <input
          name="proofUrl"
          className="input"
          defaultValue={currentProof ?? ""}
          placeholder="예: 남긴 댓글 URL 또는 스크린샷 링크"
        />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-600">참여가 기록되었습니다. 감사합니다!</p>}
      <SubmitButton className="btn-primary">
        {alreadyJoined ? "인증 링크 수정" : "이 홍보 돕기"}
      </SubmitButton>
    </form>
  );
}
