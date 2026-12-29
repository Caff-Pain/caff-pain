import { type RefObject, useEffect, useId, useRef, useState } from "react";
import { Bandage } from "../../components/ui/Logo";
import type { Drink } from "../catalog/types";
import { LIQUIDS } from "./colors";
import type { Fill } from "./fill";
import { Liquid } from "./Liquid";

const INK = "#24130e";
// 하루 목표를 나타내는 선의 높이. 그 위는 기울였을 때 출렁이고, 목표를 넘었을 때 차오르는 자리다
const LINE = 0.76;

// 많이 넘은 쪽은 컵 끝까지 차서 밖으로 흐른다. 둘 다 넘으면 덜 넘은 쪽은 그 아래에 보인다
function levelOf(ratio: number, other: number): number {
  if (ratio <= 1) return ratio * LINE;
  return ratio >= other ? 1.06 : 0.89;
}

// 놓을 자리의 크기에 맞춰 컵의 모양을 정한다. 위가 넓고 아래가 좁다
function cupIn({ w, h }: { w: number; h: number }) {
  const small = w < 220;
  const [above, below, side] = small ? [16, 14, 20] : [28, 20, 38];
  const height = Math.min(h - above - below, 520);
  const top = above + (h - above - below - height) / 2;
  const bottom = top + height;
  const wide = Math.min(w - side * 2, height * (small ? 1.15 : 1.2), 450);
  const narrow = wide * 0.78;
  const cx = w / 2;
  const [left, right, footLeft, footRight] = [cx - wide / 2, cx + wide / 2, cx - narrow / 2, cx + narrow / 2];
  const r = wide * 0.08;
  const lean = ((footLeft - left) * r) / height;
  const wall =
    `M${left} ${top}L${footLeft - lean} ${bottom - r}Q${footLeft} ${bottom} ${footLeft + r} ${bottom}` +
    `H${footRight - r}Q${footRight} ${bottom} ${footRight + lean} ${bottom - r}L${right} ${top}`;
  return { small, top, bottom, height, wide, narrow, cx, left, right, footLeft, footRight, wall };
}

// 첫 화면의 작은 컵과 오늘의 컵 화면의 큰 컵. 놓인 자리를 꽉 채운다
export function Glass({ after, next = null, drink, angle, wake }: {
  after: Fill;
  // 한 잔을 더 부었을 때. 점선으로 미리 보여 준다
  next?: Fill | null;
  // 마지막에 부은 음료
  drink: Drink | null;
  angle: RefObject<number>;
  wake: RefObject<() => void>;
}) {
  const inside = useId();
  const area = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 164, h: 150 });
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const watch = new ResizeObserver(() => {
      // 다른 크기의 화면에서 숨겨 둔 컵은 그대로 둔다
      if (el.clientWidth) setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const c = cupIn(size);
  const lineY = c.bottom - c.height * LINE;
  // 하루 목표 선이 닿는 벽의 자리
  const wallAt = c.wide / 2 - ((c.wide - c.narrow) / 2) * (1 - LINE);
  const thick = Math.max(5, c.wide * 0.024);
  const { caffeine, sugar } = after.ratios;
  const over = LIQUIDS.filter((k) => after.ratios[k.id] > 1).map((k) => k.color);
  const most = LIQUIDS[caffeine >= sugar ? 0 : 1].color;
  // 둘 다 넘으면 왼쪽으로 카페인, 오른쪽으로 당류가 흐른다
  const spills = [
    { to: -1, rim: c.left, foot: c.footLeft, color: over[0] ?? most },
    { to: 1, rim: c.right, foot: c.footRight, color: over[1] ?? over[0] ?? most },
  ];
  const on = over.length > 0;
  const tag = c.small ? 11 : 14;

  return (
    <div ref={area} className="absolute inset-0">
      <svg viewBox={`0 0 ${size.w} ${size.h}`} className="size-full" aria-hidden="true">
        <clipPath id={inside}>
          <path d={`${c.wall}Z`} />
        </clipPath>
        {spills.map(({ to, rim, foot, color }) => (
          <g key={to}>
            <ellipse
              cx={c.cx + (to * c.narrow) / 4 + to * thick}
              cy={c.bottom + thick * 0.4}
              rx={c.narrow / 4 + thick * 3}
              ry={thick * 1.5}
              fill={color}
              className="spill-floor"
              style={{ transformOrigin: `${c.cx}px ${c.bottom}px` }}
              data-on={on}
            />
            <path
              d={`M${rim + to * thick * 0.8} ${c.top + 3}L${foot + to * thick * 0.8} ${c.bottom - 2}`}
              pathLength={1}
              fill="none"
              stroke={color}
              strokeWidth={thick * 1.8}
              strokeLinecap="round"
              className="spill"
              style={{ strokeDashoffset: on ? 0 : 1, opacity: on ? 1 : 0, transitionDelay: on ? "450ms" : "0ms" }}
            />
          </g>
        ))}
        <path d={`${c.wall}Z`} fill="#fff" />
        <g clipPath={`url(#${inside})`}>
          <Liquid
            box={{ x: c.left, y: c.top, w: c.wide, h: c.height }}
            levels={[levelOf(caffeine, sugar), levelOf(sugar, caffeine)]}
            marks={
              next && [
                Math.min(levelOf(next.ratios.caffeine, next.ratios.sugar), 0.95),
                Math.min(levelOf(next.ratios.sugar, next.ratios.caffeine), 0.95),
              ]
            }
            ice={drink?.temp === "ice" && !on && after.ratio > 0.2 ? c.wide * 0.15 : 0}
            angle={angle}
            wake={wake}
          />
          {/* 밝은 바탕에서도, 진한 색 위에서도 보이게 두 색으로 긋는다 */}
          <path d={`M${c.left} ${lineY}H${c.right}`} stroke="#fff" strokeWidth={c.small ? 2 : 3} />
          <path d={`M${c.left} ${lineY}H${c.right}`} stroke={INK} strokeWidth={c.small ? 2 : 3} strokeDasharray={c.small ? "6 4" : "10 6"} />
        </g>
        <g
          transform={`rotate(-12 ${c.cx} ${c.bottom - c.height * 0.34}) translate(${c.cx} ${c.bottom - c.height * 0.34}) scale(${c.wide * 0.0044}) translate(-82 -32)`}
          className={`transition-opacity duration-300 ${drink ? "opacity-0" : ""}`}
        >
          <Bandage />
        </g>
        {/* 위에서 살짝 내려다본 컵의 입구 */}
        <ellipse cx={c.cx} cy={c.top} rx={c.wide / 2} ry={c.wide * 0.055} fill={on ? most : "#fff"} stroke={INK} strokeWidth={thick} />
        <path d={c.wall} fill="none" stroke={INK} strokeWidth={thick} strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${c.cx + wallAt - tag * 2.6} ${lineY - tag})`}>
          <rect width={tag * 5.3} height={tag * 2} fill={INK} />
          <text x={tag * 2.65} y={tag * 1.38} fill="#fff" fontSize={tag} fontWeight="700" textAnchor="middle">
            하루 목표
          </text>
        </g>
      </svg>
    </div>
  );
}
