"use client";

import { useFormState } from "react-dom";
import {
  createCohortAction,
  createInviteAction,
  type FormState,
} from "@/app/actions/admin";
import SubmitButton from "@/components/SubmitButton";

export function CreateCohortForm() {
  const [state, action] = useFormState<FormState, FormData>(
    createCohortAction,
    undefined,
  );
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="label">차수 이름</label>
        <input name="name" className="input" placeholder="예: 3차 모집" />
      </div>
      <div className="w-28">
        <label className="label">순서</label>
        <input name="order" type="number" min={1} className="input" placeholder="3" />
      </div>
      <SubmitButton className="btn-primary">차수 추가</SubmitButton>
      {state?.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
    </form>
  );
}

export function CreateInviteForm() {
  const [state, action] = useFormState<FormState, FormData>(
    createInviteAction,
    undefined,
  );
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <div>
        <label className="label">코드 (비우면 자동 생성)</label>
        <input name="code" className="input" placeholder="예: WELCOME2026" />
      </div>
      <SubmitButton className="btn-primary">초대코드 발급</SubmitButton>
      {state?.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
