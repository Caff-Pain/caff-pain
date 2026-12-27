import type { RefObject } from "react";

export type Step = "had" | "next";

// 지금 몇 번째 차례인지와 고른 음료. 고른 뒤에도 사라지지 않고, 누르면 돌아가서 바꾼다
export function Steps({
  step,
  had,
  next,
  onStep,
  canChange = true,
  nextRef,
}: {
  step: Step;
  had: string | null;
  next: string | null;
  onStep: (step: Step) => void;
  canChange?: boolean;
  nextRef: RefObject<HTMLButtonElement | null>;
}) {
  const items = [
    { id: "had" as const, label: "1. 아까 마신 음료", value: had ?? "골라 주세요", disabled: !canChange },
    { id: "next" as const, label: "2. 한 잔 더", value: next ?? (had ? "부어 보세요" : "아직"), disabled: !had },
  ];
  return (
    <div className="mb-3 grid grid-cols-2 gap-2">
      {items.map(({ id, label, value, disabled }) => (
        <button
          key={id}
          ref={id === "next" ? nextRef : undefined}
          type="button"
          disabled={disabled}
          aria-current={step === id ? "step" : undefined}
          onClick={() => onStep(id)}
          className={`min-w-0 border-b-3 pt-1 pb-1.5 text-left leading-tight press ${step === id ? "border-espresso" : "border-espresso/25"}`}
        >
          <span className="flex justify-between gap-2 pr-2 text-[.8125rem]">
            {label}
            {id === "had" && had && canChange && step === "next" && <span className="underline underline-offset-2">바꾸기</span>}
          </span>
          <span className={`mt-0.5 block truncate ${step === id || (id === "had" && had) ? "font-bold" : ""}`}>{value}</span>
        </button>
      ))}
    </div>
  );
}
