import { useRef } from "react";
import { Bandage } from "../../components/ui/Logo";
import { DAY_GOAL } from "../after/after";
import type { Drink } from "../catalog/types";
import { SIDES } from "./colors";
import { sayAll } from "./CupStatus";
import type { Fill } from "./fill";
import { Halves } from "./Halves";
import { useTilt } from "./useTilt";

// 컵 안쪽. 맨 위가 하루 목표다
const INSIDE = { x: 20, y: 24, w: 200, h: 236 };
const WALL = "M34 20L56 250Q57 262 69 262H171Q183 262 184 250L206 20";
// 넘친 쪽의 바깥으로 흘러내린다: 컵 위로 부푼 모양, 벽을 타는 줄, 바닥에 고인 자리
const SPILL = [
  { top: "M24 24Q26 11 118 9V26H40Q32 30 24 24Z", drip: "M29 22L50 256", floor: 66 },
  { top: "M216 24Q214 11 122 9V26H200Q208 30 216 24Z", drip: "M211 22L190 256", floor: 174 },
];

// 하루 목표만큼 담기는 컵. 목표를 넘은 쪽이 밖으로 흘러넘친다
export function Glass({ drink, before, after, className = "" }: {
  // 마지막에 부은 음료
  drink: Drink | null;
  before: Fill;
  after: Fill;
  className?: string;
}) {
  const wake = useRef(() => {});
  const { angle } = useTilt(wake);
  const spills = SIDES.map((side, i) => ({ ...SPILL[i], color: side.colors[1], over: Math.max(0, after.ratios[side.id] - 1) }));
  return (
    <svg viewBox="0 0 240 284" className={className} role="img" aria-label={`하루 목표만큼 담기는 컵: ${sayAll(after, DAY_GOAL)}`}>
      <defs>
        <clipPath id="glass-inside">
          <path d={`${WALL}Z`} />
        </clipPath>
      </defs>
      {spills.map(({ drip, floor, color, over }) => (
        <g key={drip}>
          <ellipse cx={floor} cy="266" rx="58" ry="13" fill={color} className="spill-floor" data-on={over > 0} />
          <path
            d={drip}
            pathLength={1}
            fill="none"
            stroke={color}
            strokeWidth={13}
            strokeLinecap="round"
            className="spill"
            style={{ strokeDashoffset: over > 0 ? 0 : 1, opacity: over > 0 ? 1 : 0, transitionDelay: over > 0 ? "350ms" : "0ms" }}
          />
        </g>
      ))}
      <path d={`${WALL}Z`} fill="#fff" />
      <g clipPath="url(#glass-inside)">
        <Halves
          box={INSIDE}
          before={before}
          after={after}
          // 넘치면 출렁여도 컵 위쪽이 비어 보이지 않게 조금 더 채운다
          level={(ratio) => Math.min(ratio, 1.06)}
          ice={drink?.temp === "ice" ? 34 : 0}
          iceAt={0.56}
          angle={angle}
          wake={wake}
          label={(side) => (
            <text x={side.id === "caffeine" ? 89 : 151} y="249" fontSize="19" fontWeight="700" textAnchor="middle">
              {side.name}
            </text>
          )}
        />
        <path d="M120 24V262" stroke="#24130e" strokeWidth="5" />
      </g>
      <g transform="rotate(-12 120 150) translate(58 126) scale(.76)" className={`transition-opacity duration-300 ${drink ? "opacity-0" : ""}`}>
        <Bandage />
      </g>
      <path d={WALL} fill="none" stroke="#24130e" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      {spills.map(({ top, color, over }) => (
        <path key={top} d={top} fill={color} className="spill-top" data-on={over > 0} />
      ))}
      {/* 컵의 맨 위가 하루 목표라는 표시 */}
      <path d="M22 20H218" stroke="#24130e" strokeWidth="4" strokeDasharray="9 7" className={after.over.length ? "opacity-0" : ""} />
    </svg>
  );
}
