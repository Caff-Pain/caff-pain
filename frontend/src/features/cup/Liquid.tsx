import { type ReactNode, type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from "react";

import { inkOn } from "./colors";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const POINTS = 40;
const useBrowserLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

// 얼음이 뜨는 자리(왼쪽 0, 오른쪽 1)와 기운 정도
const ICE = [
  { at: 0.3, turn: -14 },
  { at: 0.52, turn: 9 },
  { at: 0.72, turn: -5 },
];

// 높아진 쪽이 그릴 수 있는 자리를 벗어나 잘리지 않게 수면의 기울기를 줄인다
function slopeOf({ w, h }: Box, level: number, tilt: number): number {
  const room = Math.max(0.06, ((1 - level) * h * 0.92) / (w / 2));
  return Math.max(-room, Math.min(room, Math.tan(tilt)));
}

// 얼음은 수면을 따라 오르내리고 함께 기운다
function afloat({ x, y, w, h }: Box, ice: number, i: number, level: number, slope: number, wave: number[], shift: number): string {
  const turn = ICE[i].turn;
  const at = ICE[i].at + shift;
  const top = y + h * (1 - level) + slope * (at - 0.5) * w - (wave[Math.round(at * POINTS)] ?? 0);
  return `translate(${(x + at * w).toFixed(1)} ${(top + ice * 0.45).toFixed(1)}) rotate(${(turn + (Math.atan(slope) * 180) / Math.PI).toFixed(1)})`;
}

// 수면의 높이 목록으로 액체 모양을 그린다
function shape({ x, y, w, h }: Box, level: number, slope: number, wave: number[]): string {
  const top = Array.from({ length: POINTS + 1 }, (_, i) => {
    const across = (i / POINTS - 0.5) * w;
    const at = y + h * (1 - level) + (level > 0 ? slope * across - (wave[i] ?? 0) : 0);
    return `${(x + w / 2 + across).toFixed(1)} ${Math.min(y + h, at).toFixed(1)}`;
  });
  // 옆과 아래는 밖으로 조금 넘겨 그려서 수면에만 선이 보인다
  const [left, right, bottom] = [x - 4, x + w + 4, y + h + 4];
  return `M${left} ${bottom}V${top[0].split(" ")[1]}L${top.join("L")}H${right}V${bottom}Z`;
}

// 컵에 담긴 두 겹의 액체. 부으면 차오르며 출렁이고, 기울이면 수면이 수평을 지킨다
export function Liquid({
  box,
  levels,
  colors,
  ice,
  angle,
  wake,
  label,
}: {
  box: Box;
  // 아까 마신 것까지의 높이, 다음 잔까지의 높이 (0~1)
  levels: [number, number];
  colors: [string, string];
  // 얼음 한 변의 길이. 따뜻한 음료면 0
  ice: number;
  angle: RefObject<number>;
  // 기울기가 바뀌면 부르는 함수를 넣어 둔다
  wake: RefObject<() => void>;
  // 컵 위에 쓰는 글. 음료에 잠긴 부분만 그 색에 맞는 글자색으로 바뀐다
  label?: ReactNode;
}) {
  const paths = [useRef<SVGPathElement>(null), useRef<SVGPathElement>(null)] as const;
  const clips = [useRef<SVGPathElement>(null), useRef<SVGPathElement>(null)] as const;
  // 글이 있으면 얼음을 그 오른쪽으로 옮긴다
  const shift = label ? 0.18 : 0;
  const cubes = useRef<(SVGRectElement | null)[]>([]);
  const now = useRef({ levels: [...levels], tilt: 0, spin: 0, wave: Array<number>(POINTS + 1).fill(0), speed: Array<number>(POINTS + 1).fill(0) });
  const goal = useRef({ box, levels, ice, shift });
  goal.current = { box, levels, ice, shift };
  const frame = useRef(0);

  const draw = useCallback(() => {
    const s = now.current;
    const { box: b, ice: size, shift: right } = goal.current;
    const slope = slopeOf(b, s.levels[1], s.tilt);
    const shapes = [shape(b, s.levels[0], slope, s.wave.map((n) => n * 0.5)), shape(b, s.levels[1], slope, s.wave)];
    shapes.forEach((d, i) => {
      paths[i].current?.setAttribute("d", d);
      clips[i].current?.setAttribute("d", d);
    });
    cubes.current.forEach((el, i) => el?.setAttribute("transform", afloat(b, size, i, s.levels[1], slope, s.wave, right)));
  }, [clips[0], clips[1], paths[0], paths[1]]);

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
      const gap = level - s.levels[i];
      if (still || Math.abs(gap) < 0.001) s.levels[i] = level;
      else {
        s.levels[i] += gap * 0.07;
        moving = true;
        // 붓는 동안 가운데 수면을 흔든다
        if (i === 1 && gap > 0.02) s.speed[POINTS / 2 + Math.round(Math.sin(performance.now() / 70) * 3)] -= b.h * 0.012;
      }
    });
    if (!still) {
      for (let i = 0; i <= POINTS; i++) {
        const left = s.wave[Math.max(0, i - 1)];
        const right = s.wave[Math.min(POINTS, i + 1)];
        s.speed[i] = (s.speed[i] + (left + right - 2 * s.wave[i]) * 0.22 - s.wave[i] * 0.012) * 0.965;
      }
      for (let i = 0; i <= POINTS; i++) {
        s.wave[i] += s.speed[i];
        if (Math.abs(s.wave[i]) + Math.abs(s.speed[i]) > 0.15) moving = true;
      }
    }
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

  return (
    <>
      <path ref={paths[1]} d={shape(box, levels[1], 0, [])} fill={colors[1]} />
      <path ref={paths[0]} d={shape(box, levels[0], 0, [])} fill={colors[0]} stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
      {ice > 0 &&
        ICE.map((cube, i) => (
          <rect
            key={cube.at}
            ref={(el) => {
              cubes.current[i] = el;
            }}
            x={-ice / 2}
            y={-ice / 2}
            width={ice}
            height={ice}
            rx={ice * 0.12}
            fill="#fff"
            fillOpacity=".5"
            stroke="#fff"
            strokeWidth="2"
            transform={afloat(box, ice, i, levels[1], 0, [], shift)}
          />
        ))}
      {label && (
        <>
          <g fill="#24130e">{label}</g>
          {[1, 0].map((i) => (
            <g key={i} clipPath={`url(#liquid-${i})`}>
              <clipPath id={`liquid-${i}`}>
                <path ref={clips[i]} d={shape(box, levels[i], 0, [])} />
              </clipPath>
              <g fill={inkOn(colors[i])}>{label}</g>
            </g>
          ))}
        </>
      )}
    </>
  );
}
