"use client";

import { useFormState } from "react-dom";
import SubmitButton from "./SubmitButton";

type FormState = { error?: string; ok?: boolean } | undefined;
type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** 인자 없는 서버 액션을 버튼 한 개로 실행하고 에러를 인라인 표시 */
export default function ActionButton({
  action,
  children,
  className = "btn-ghost",
  confirm,
  successText,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  confirm?: string;
  successText?: string;
}) {
  const [state, formAction] = useFormState(action, undefined);
  return (
    <div>
      <form
        action={formAction}
        onSubmit={(e) => {
          if (confirm && !window.confirm(confirm)) e.preventDefault();
        }}
      >
        <SubmitButton className={className}>{children}</SubmitButton>
      </form>
      {state?.error && <p className="mt-1 text-xs text-red-600">{state.error}</p>}
      {state?.ok && successText && (
        <p className="mt-1 text-xs text-green-600">{successText}</p>
      )}
    </div>
  );
}
