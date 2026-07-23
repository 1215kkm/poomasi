"use client";

import { useFormState, useFormStatus } from "react-dom";
import { setVacationAction, type FormState } from "@/app/actions/fairness";

function Switch({ on }: { on: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      role="switch"
      aria-checked={on}
      aria-label="휴면 모드"
      disabled={pending}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-60 ${
        on ? "bg-mint-500" : "bg-stone-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          on ? "translate-x-[22px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default function VacationToggle({ on }: { on: boolean }) {
  const [, action] = useFormState<FormState, FormData>(setVacationAction, undefined);
  return (
    <form action={action} className="flex items-center gap-2">
      <span className="text-sm text-stone-500">휴면 모드</span>
      <input type="hidden" name="on" value={on ? "false" : "true"} />
      <Switch on={on} />
    </form>
  );
}
