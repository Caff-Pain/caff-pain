import type { ReactNode } from "react";

const look =
  "flex min-h-11 items-center rounded border border-[#c9b5ab] px-4 font-medium press hover:border-mocha has-checked:border-espresso has-checked:bg-espresso has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-rust";

export function Fieldset({ legend, hint, children }: { legend: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-lg font-bold">{legend}</legend>
      {hint && <p className="mt-1 max-w-prose text-mocha">{hint}</p>}
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

// 하나만 고르기
export function RadioGroup<T extends string>({
  name,
  value,
  options,
  onChange,
  compact = false,
}: {
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  // 한 줄을 똑같이 나눠 쓴다
  compact?: boolean;
}) {
  return (
    <div className={compact ? "grid grid-flow-col auto-cols-fr gap-1.5" : "flex flex-wrap gap-2"}>
      {options.map((o) => (
        <label key={o.value} className={`${look} ${compact ? "justify-center px-0.5! text-[clamp(.75rem,3.6vw,.9375rem)] whitespace-nowrap" : ""}`}>
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

// 여러 개 고르기
export function CheckGroup<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T[];
  options: readonly T[];
  onChange: (value: T[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <label key={o} className={look}>
            <input
              type="checkbox"
              className="sr-only"
              checked={on}
              onChange={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}
            />
            {o}
          </label>
        );
      })}
    </div>
  );
}

// 단위가 붙은 숫자 입력. 비우면 null
export function NumberField({
  id,
  label,
  unit,
  value,
  min,
  max,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  unit: string;
  value: number | null;
  min: number;
  max: number;
  hint?: ReactNode;
  onChange: (value: number | null) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-lg font-bold">
        {label}
      </label>
      <div className="mt-2 flex w-48 items-center rounded border border-[#c9b5ab] pr-4 focus-within:border-espresso">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value ?? ""}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className="min-h-12 w-full rounded bg-transparent px-4 text-lg font-bold outline-none"
        />
        <span className="shrink-0 text-mocha">{unit}</span>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 max-w-prose text-mocha">
          {hint}
        </p>
      )}
    </div>
  );
}
