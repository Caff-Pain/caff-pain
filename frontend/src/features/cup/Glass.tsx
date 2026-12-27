import { useRef } from "react";
import { drinkColor } from "../../components/ui/DrinkIcon";
import type { Drink } from "../catalog/types";
import type { Fill } from "./fill";
import { Liquid } from "./Liquid";
import { useTilt } from "./useTilt";

// 컵 안쪽. 맨 위가 하루 목표다
const INSIDE = { x: 20, y: 44, w: 200, h: 216 };
const WALL = "M36 40L57 250Q58 262 70 262H170Q182 262 183 250L204 40";
// 넘친 음료가 흘러내리는 줄. 많이 넘칠수록 길게 흐른다
const DRIPS = ["M34 44L46 168", "M206 44L191 214", "M72 42V96", "M150 42V132", "M176 42V78"];

// 하루 목표만큼 담기는 컵. 목표를 넘으면 밖으로 흘러넘친다
export function Glass({ had, next, before, after, className = "" }: {
  had: Drink | null;
  next: Drink | null;
  before: Fill;
  after: Fill;
  className?: string;
}) {
  const wake = useRef(() => {});
  const { angle } = useTilt(wake);
  const over = Math.max(0, after.ratio - 1);
  const hadColor = drinkColor(had?.name ?? "");
  const nextColor = next ? drinkColor(next.name) : hadColor;
  // 넘치면 출렁여도 컵 위쪽이 비어 보이지 않게 조금 더 채운다
  const cap = (n: number) => Math.min(n, 1.06);
  return (
    <svg viewBox="0 0 240 290" className={className} role="img" aria-label={`하루 목표의 ${Math.round(after.ratio * 100)}%가 찬 컵`}>
      <defs>
        <clipPath id="glass-inside">
          <path d={`${WALL}Z`} />
        </clipPath>
      </defs>
      <ellipse cx="120" cy="268" rx="112" ry="13" fill={nextColor} className="spill-floor" data-on={over > 0} />
      <path d={`${WALL}Z`} fill="#fff" />
      <g clipPath="url(#glass-inside)">
        <Liquid box={INSIDE} levels={[cap(before.ratio), cap(after.ratio)]} colors={[hadColor, nextColor]} ice={(next ?? had)?.temp === "ice" ? 34 : 0} angle={angle} wake={wake} />
        <path d="M52 98H70M57 152H75M62 206H80" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      </g>
      <path d={WALL} fill="none" stroke="#24130e" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 44Q120 22 206 44Z" fill={nextColor} className="spill-top" data-on={over > 0} />
      {DRIPS.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          fill="none"
          stroke={nextColor}
          strokeWidth={i < 2 ? 13 : 10}
          strokeLinecap="round"
          className="spill"
          style={{ strokeDashoffset: over > 0 ? 1 - Math.min(1, 0.45 + over) : 1, opacity: over > 0 ? 1 : 0, transitionDelay: `${over > 0 ? 350 + i * 60 : 0}ms` }}
        />
      ))}
    </svg>
  );
}
