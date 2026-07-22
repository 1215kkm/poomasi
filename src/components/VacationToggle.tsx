"use client";

import { useFormState } from "react-dom";
import { setVacationAction, type FormState } from "@/app/actions/fairness";
import SubmitButton from "./SubmitButton";

export default function VacationToggle({ on }: { on: boolean }) {
  const [, action] = useFormState<FormState, FormData>(
    setVacationAction,
    undefined,
  );
  return (
    <form action={action}>
      <input type="hidden" name="on" value={on ? "false" : "true"} />
      <SubmitButton className={on ? "btn-primary" : "btn-ghost"}>
        {on ? "휴면 해제 (순번 복귀)" : "휴면 모드 (잠시 순번 빠지기)"}
      </SubmitButton>
    </form>
  );
}
