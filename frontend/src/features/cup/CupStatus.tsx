import type { Fill } from "./fill";

// 컵이 얼마나 찼는지 두 줄로 말한다
export function say(fill: Fill): [string, string] {
  if (fill.over.length) return [fill.over[0].replace(/[\d.]+/, (n) => String(Math.max(1, Math.round(Number(n))))), "넘쳐요"];
  return fill.ratio ? [`${Math.round(fill.ratio * 100)}%`, "찼어요"] : ["아직", "비어 있어요"];
}

export const used = (fill: Fill) => `카페인 ${fill.caffeineMg} mg, 당류 ${fill.sugarG} g`;

// 화면을 보지 않는 사람에게도 바뀐 결과를 읽어 준다
export function CupStatus({ fill }: { fill: Fill }) {
  return (
    <p aria-live="polite" className="sr-only">
      {say(fill).join(" ")}. {used(fill)}
      {fill.over[1] && `. ${fill.over[1]}도 넘어요`}
    </p>
  );
}
