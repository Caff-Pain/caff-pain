import { useRef } from "react";
import { Bandage } from "../../components/ui/Logo";
import type { Drink } from "../catalog/types";
import { layerColors } from "./colors";
import type { Fill } from "./fill";
import { Liquid } from "./Liquid";
import { useTilt } from "./useTilt";

// 컵 안쪽. 맨 위가 하루 목표다
const INSIDE = { x: 20, y: 24, w: 200, h: 236 };
const WALL = "M34 20L56 250Q57 262 69 262H171Q183 262 184 250L206 20";
// 넘친 음료가 컵 바깥으로 흘러내리는 줄
const DRIPS = ["M29 22L38 120", "M211 22L190 262"];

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
  const colors = layerColors(had, next);
  // 넘치면 출렁여도 컵 위쪽이 비어 보이지 않게 조금 더 채운다
  const cap = (n: number) => Math.min(n, 1.06);
  return (
    <svg viewBox="0 0 240 284" className={className} role="img" aria-label={`하루 목표의 ${Math.round(after.ratio * 100)}%가 찬 컵`}>
      <defs>
        <clipPath id="glass-inside">
          <path d={`${WALL}Z`} />
        </clipPath>
      </defs>
      <ellipse cx="120" cy="266" rx="112" ry="14" fill={colors[1]} className="spill-floor" data-on={over > 0} />
      {DRIPS.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          fill="none"
          stroke={colors[1]}
          strokeWidth={13}
          strokeLinecap="round"
          className="spill"
          style={{ strokeDashoffset: over > 0 ? 1 - Math.min(1, 0.5 + over) : 1, opacity: over > 0 ? 1 : 0, transitionDelay: `${over > 0 ? 350 + i * 60 : 0}ms` }}
        />
      ))}
      <path d={`${WALL}Z`} fill="#fff" />
      <g clipPath="url(#glass-inside)">
        <Liquid box={INSIDE} levels={[cap(before.ratio), cap(after.ratio)]} colors={colors} ice={(next ?? had)?.temp === "ice" ? 36 : 0} angle={angle} wake={wake} />
      </g>
      <g transform="rotate(-12 120 176) translate(58 152) scale(.76)">
        <Bandage />
      </g>
      <path d={WALL} fill="none" stroke="#24130e" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 24Q26 11 120 9T216 24Q208 30 200 24H40Q32 30 24 24Z" fill={colors[1]} className="spill-top" data-on={over > 0} />
      {/* 컵의 맨 위가 하루 목표라는 표시 */}
      <path d="M22 20H218" stroke="#24130e" strokeWidth="4" strokeDasharray="9 7" className={over > 0 ? "opacity-0" : ""} />
    </svg>
  );
}
