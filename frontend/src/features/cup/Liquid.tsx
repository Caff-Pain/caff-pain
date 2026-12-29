import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { LIQUIDS } from "./colors";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const POINTS = 44;
const useBrowserLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
// 잔잔할 때도 남는 물결. 둘의 모양을 달리해서 높이가 비슷해도 두 선으로 보인다
const RIPPLE = [
  { turns: 2, from: 0 },
  { turns: 3, from: Math.PI * 0.8 },
];
const ICE = [
  { at: 0.34, turn: -11 },
  { at: 0.64, turn: 8 },
];

interface Surface {
  slope: number;
  waves: number[][];
}

// 높아진 쪽이 컵 밖으로 나가 잘리지 않게 수면의 기울기를 줄인다
function slopeOf({ w, h }: Box, level: number, tilt: number): number {
  const room = Math.max(0.05, ((1 - level) * h * 0.92) / (w / 2));
  return Math.max(-room, Math.min(room, Math.tan(tilt)));
}

// i번째 액체의 가로 자리 t(0~1)에서 수면이 있는 높이
function heightAt({ y, w, h }: Box, level: number, i: number, t: number, { slope, waves }: Surface): number {
  if (level <= 0) return y + h + 12;
  const ripple = Math.sin(t * Math.PI * 2 * RIPPLE[i].turns + RIPPLE[i].from) * w * 0.012;
  return y + h * (1 - level) + slope * (t - 0.5) * w - (waves[i][Math.round(t * POINTS)] ?? 0) + ripple;
}

function surface(box: Box, level: number, i: number, state: Surface): string {
  return Array.from({ length: POINTS + 1 }, (_, n) => {
    const t = n / POINTS;
    return `${(box.x + t * box.w).toFixed(1)} ${heightAt(box, level, i, t, state).toFixed(1)}`;
  }).join("L");
}

const body = ({ x, y, w, h }: Box, line: string) => `M${line}L${x + w} ${y + h + 12}H${x}Z`;

const afloat = (box: Box, size: number, level: number, i: number, n: number, state: Surface) =>
  `translate(${(box.x + ICE[n].at * box.w).toFixed(1)} ${(heightAt(box, level, i, ICE[n].at, state) + size * 0.45).toFixed(1)}) rotate(${(
    ICE[n].turn +
    (Math.atan(state.slope) * 180) / Math.PI
  ).toFixed(1)})`;

const calm = (): number[][] => LIQUIDS.map(() => Array<number>(POINTS + 1).fill(0));

// 한 컵에 카페인과 당류가 저마다 바닥에서부터 찬다. 부으면 출렁이고, 기울이면 수면이 수평을 지킨다
export function Liquid({
  box,
  levels,
  marks = null,
  ice,
  angle,
  wake,
}: {
  box: Box;
  // 카페인과 당류의 높이 (0~1)
  levels: [number, number];
  // 다음 잔을 부었을 때의 높이. 점선으로 미리 보여 준다
  marks?: [number, number] | null;
  // 얼음 한 변의 길이. 얼음이 없으면 0
  ice: number;
  angle: RefObject<number>;
  // 기울기가 바뀌면 부르는 함수를 넣어 둔다
  wake: RefObject<() => void>;
}) {
  const root = useRef<SVGGElement>(null);
  const now = useRef({ levels: [...levels], tilt: 0, spin: 0, waves: calm(), speeds: calm() });
  const goal = useRef({ box, levels, marks, ice });
  goal.current = { box, levels, marks, ice };
  const frame = useRef(0);
  // 높은 쪽을 뒤에, 낮은 쪽을 앞에 그려야 둘 다 보인다
  const order = levels[0] >= levels[1] ? [0, 1] : [1, 0];

  const draw = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const s = now.current;
    const { box: b, ice: size, marks: next } = goal.current;
    const higher = s.levels[0] >= s.levels[1] ? 0 : 1;
    const state = { slope: slopeOf(b, s.levels[higher], s.tilt), waves: s.waves };
    LIQUIDS.forEach((_, i) => {
      const line = surface(b, s.levels[i], i, state);
      el.querySelector(`[data-body="${i}"]`)?.setAttribute("d", body(b, line));
      for (const path of el.querySelectorAll(`[data-line="${i}"]`)) path.setAttribute("d", `M${line}`);
      if (next) {
        const mark = `M${surface(b, next[i], i, state)}`;
        for (const path of el.querySelectorAll(`[data-mark="${i}"]`)) path.setAttribute("d", mark);
      }
    });
    el.querySelectorAll("rect").forEach((cube, n) => cube.setAttribute("transform", afloat(b, size, s.levels[higher], higher, n, state)));
  }, []);

  const step = useCallback(() => {
    const s = now.current;
    const { box: b, levels: to } = goal.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 수면은 스프링처럼 목표 각도를 지나쳤다가 돌아온다
    const want = still ? 0 : angle.current;
    s.spin = (s.spin + (want - s.tilt) * 0.05) * 0.9;
    s.tilt = still ? 0 : s.tilt + s.spin;

    let moving = Math.abs(s.spin) + Math.abs(want - s.tilt) > 0.0008;
    to.forEach((level, i) => {
      const wave = s.waves[i];
      const speed = s.speeds[i];
      const gap = level - s.levels[i];
      if (still || Math.abs(gap) < 0.001) s.levels[i] = level;
      else {
        s.levels[i] += gap * 0.07;
        moving = true;
        // 붓는 동안 가운데 수면을 흔든다
        if (gap > 0.02) speed[POINTS / 2 + Math.round(Math.sin(performance.now() / 70 + i) * 3)] -= b.h * 0.012;
      }
      if (still) return;
      for (let n = 0; n <= POINTS; n++) {
        const left = wave[Math.max(0, n - 1)];
        const right = wave[Math.min(POINTS, n + 1)];
        speed[n] = (speed[n] + (left + right - 2 * wave[n]) * 0.22 - wave[n] * 0.012) * 0.965;
      }
      for (let n = 0; n <= POINTS; n++) {
        wave[n] += speed[n];
        if (Math.abs(wave[n]) + Math.abs(speed[n]) > 0.15) moving = true;
      }
    });
    draw();
    // 잔잔해지면 멈춰서 배터리를 아낀다
    frame.current = moving ? requestAnimationFrame(step) : 0;
  }, [angle, draw]);

  const start = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(step);
  }, [step]);

  // React가 다시 그린 d를 움직이던 모양으로 되돌린다
  useBrowserLayout(() => {
    wake.current = start;
    draw();
    start();
  });
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  const flat = { slope: 0, waves: calm() };
  const lines = levels.map((level, i) => surface(box, level, i, flat));
  const thick = Math.max(3.5, box.w * 0.014);
  return (
    <g ref={root}>
      {order.map((i, n) => (
        // 앞에 그린 쪽은 살짝 비쳐서 뒤에도 차 있다는 것이 보인다
        <path key={i} data-body={i} d={body(box, lines[i])} fill={LIQUIDS[i].color} fillOpacity={n ? 0.86 : 1} />
      ))}
      {ice > 0 &&
        ICE.map((cube, n) => (
          <rect
            key={cube.at}
            x={-ice / 2}
            y={-ice / 2}
            width={ice}
            height={ice}
            rx={ice * 0.12}
            fill="#fff"
            fillOpacity=".45"
            stroke="#fff"
            strokeWidth="2"
            transform={afloat(box, ice, levels[order[0]], order[0], n, flat)}
          />
        ))}
      {/* 물결 선은 맨 위에 긋는다. 흰 테두리가 있어 같은 색 위에서도 보인다 */}
      {LIQUIDS.map((kind, i) => (
        <g key={kind.id} fill="none" strokeLinejoin="round">
          <path data-line={i} d={`M${lines[i]}`} stroke="#fff" strokeWidth={thick * 2.1} />
          <path data-line={i} d={`M${lines[i]}`} stroke={kind.line} strokeWidth={thick} />
          {marks && marks[i] > levels[i] + 0.004 && (
            <>
              <path data-mark={i} d={`M${surface(box, marks[i], i, flat)}`} stroke="#fff" strokeWidth={thick * 2} />
              <path data-mark={i} d={`M${surface(box, marks[i], i, flat)}`} stroke={kind.line} strokeWidth={thick} strokeDasharray={`${thick * 1.6} ${thick * 1.4}`} />
            </>
          )}
        </g>
      ))}
    </g>
  );
}
