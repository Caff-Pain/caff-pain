import type { Fill } from "./fill";

// 컵이 얼마나 찼는지 글로 알린다. 색과 그림만으로 알리지 않는다
export function CupStatus({ fill }: { fill: Fill }) {
  const over = fill.over.length > 0;
  return (
    <p aria-live="polite" className="leading-snug">
      <strong className="block text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
        {over ? `${fill.over[0]} 넘쳐요` : fill.ratio ? `${Math.round(fill.ratio * 100)}% 찼어요` : "아직 비어 있어요"}
      </strong>
      <span className="mt-1 block text-sm">
        {over && fill.over[1] ? `${fill.over[1]}도 넘어요. ` : ""}카페인 {fill.caffeineMg} mg, 당류 {fill.sugarG} g
        {fill.partial && " (카페가 공개하지 않은 수치는 빠져 있어요)"}
      </span>
    </p>
  );
}
