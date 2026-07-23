"use client";

import { useState } from "react";
import { ACTION_TYPES } from "@/lib/constants";
import { CheckIcon } from "./icons";

// 요청 행동 다중 선택 pill (선택값을 ", "로 합쳐 hidden input에 저장)
export default function ActionPills({
  name = "actionType",
  defaultValue = "좋아요",
}: {
  name?: string;
  defaultValue?: string;
}) {
  const [selected, setSelected] = useState<string[]>(
    defaultValue
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );

  const toggle = (a: string) =>
    setSelected((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a],
    );

  return (
    <div>
      <input type="hidden" name={name} value={selected.join(", ")} />
      <div className="flex flex-wrap gap-2">
        {ACTION_TYPES.map((a) => {
          const on = selected.includes(a);
          return (
            <button
              key={a}
              type="button"
              onClick={() => toggle(a)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                on
                  ? "border-primary-400 bg-primary-50 text-primary-700"
                  : "border-[#e7dbd0] bg-white text-stone-600 hover:border-primary-200"
              }`}
            >
              {a}
              {on && <CheckIcon className="h-4 w-4 text-primary-500" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
