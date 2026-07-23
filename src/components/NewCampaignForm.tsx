"use client";

import { useFormState } from "react-dom";
import { createCampaignAction, type FormState } from "@/app/actions/campaign";
import ActionPills from "./ActionPills";
import SubmitButton from "./SubmitButton";

export default function NewCampaignForm({
  defaultAffiliation,
}: {
  defaultAffiliation?: string | null;
}) {
  const [state, action] = useFormState<FormState, FormData>(createCampaignAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-8 md:grid-cols-2">
        {/* 좌 */}
        <div className="space-y-4">
          <div>
            <label className="label">홍보 제목 *</label>
            <input name="title" className="input" placeholder="예: 신제품 캔들 인스타 게시물 홍보" />
          </div>
          <div>
            <label className="label">소속 · 브랜드 *</label>
            <input name="affiliation" className="input" defaultValue={defaultAffiliation ?? ""} placeholder="하나공방 (수제 캔들)" />
          </div>
          <div>
            <label className="label">홍보 대상 URL *</label>
            <input name="targetUrl" className="input" placeholder="https://..." />
          </div>
          <div>
            <label className="label">설명 *</label>
            <textarea name="description" rows={4} className="input" placeholder="멤버들에게 부탁할 내용을 적어주세요." />
          </div>
        </div>

        {/* 우 */}
        <div className="space-y-4">
          <div>
            <label className="label">요청 행동 *</label>
            <ActionPills />
          </div>
          <div>
            <label className="label">목표 참여 수 (선택)</label>
            <input name="goalCount" type="number" min={1} className="input" placeholder="10명" />
          </div>
          <div>
            <label className="label">마감일 (선택)</label>
            <input name="deadline" type="date" className="input" />
          </div>
        </div>
      </div>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton className="btn-primary w-full py-3 text-base">홍보 요청 등록</SubmitButton>
      <p className="text-center text-sm text-stone-400">등록 후 홍보 목록에서 참여 현황을 확인할 수 있어요.</p>
    </form>
  );
}
