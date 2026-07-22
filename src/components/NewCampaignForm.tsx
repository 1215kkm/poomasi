"use client";

import { useFormState } from "react-dom";
import { createCampaignAction, type FormState } from "@/app/actions/campaign";
import { ACTION_TYPES } from "@/lib/constants";
import SubmitButton from "./SubmitButton";

export default function NewCampaignForm({
  defaultAffiliation,
}: {
  defaultAffiliation?: string | null;
}) {
  const [state, action] = useFormState<FormState, FormData>(
    createCampaignAction,
    undefined,
  );
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label">홍보 제목 *</label>
        <input name="title" className="input" placeholder="예: 신제품 캔들 인스타 게시물 홍보" />
      </div>
      <div>
        <label className="label">소속 / 브랜드 * (명확히 기재)</label>
        <input
          name="affiliation"
          className="input"
          defaultValue={defaultAffiliation ?? ""}
          placeholder="예: 하나공방 (수제 캔들)"
        />
      </div>
      <div>
        <label className="label">홍보 대상 URL *</label>
        <input name="targetUrl" className="input" placeholder="https://instagram.com/p/..." />
      </div>
      <div>
        <label className="label">요청 행동 *</label>
        <select name="actionType" className="input" defaultValue={ACTION_TYPES[0]}>
          {ACTION_TYPES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
          <option value="좋아요, 댓글">좋아요 + 댓글</option>
          <option value="좋아요, 댓글, 공유">좋아요 + 댓글 + 공유</option>
        </select>
      </div>
      <div>
        <label className="label">설명 *</label>
        <textarea
          name="description"
          rows={4}
          className="input"
          placeholder="멤버들에게 부탁할 내용을 적어주세요."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">목표 참여 수 (선택)</label>
          <input name="goalCount" type="number" min={1} className="input" placeholder="10" />
        </div>
        <div>
          <label className="label">마감일 (선택)</label>
          <input name="deadline" type="date" className="input" />
        </div>
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton className="btn-primary w-full">홍보 요청 등록</SubmitButton>
    </form>
  );
}
