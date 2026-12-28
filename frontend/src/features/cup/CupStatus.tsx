import type { Goal } from "../after/after";
import { round1 } from "../catalog/format";
import { SIDES } from "./colors";
import type { Fill } from "./fill";

type Side = (typeof SIDES)[number];

export const amounts = (fill: Fill, goal: Goal, id: Side["id"]) =>
  id === "sugar" ? { used: fill.sugarG, goal: goal.sugarG } : { used: fill.caffeineMg, goal: goal.caffeineMg };

// 하루 목표의 몇 %인지. 넘으면 넘은 양을 말한다
export function say(fill: Fill, goal: Goal, { id, unit }: Side): string {
  const a = amounts(fill, goal, id);
  // 숫자와 단위가 두 줄로 갈라지지 않게 줄바꿈 없는 빈칸을 쓴다
  return a.used > a.goal ? `${Math.max(1, Math.round(a.used - a.goal))}\u00a0${unit} 넘침` : `${Math.round((a.used / a.goal) * 100)}%`;
}

export const sayAll = (fill: Fill, goal: Goal) => SIDES.map((s) => `${s.name} ${say(fill, goal, s)}`).join(", ");

// 화면을 보지 않는 사람에게도 바뀐 결과를 읽어 준다
export function CupStatus({ fill, goal }: { fill: Fill; goal: Goal }) {
  return (
    <p aria-live="polite" className="sr-only">
      {fill.ratio ? `하루 목표 가운데 ${sayAll(fill, goal)}` : "컵이 아직 비어 있어요"}
    </p>
  );
}

// 컵 옆에 쓰는 두 수치. 네모의 색이 컵 속의 색과 같다
export function Meters({ fill, goal }: { fill: Fill; goal: Goal }) {
  return (
    <dl className="space-y-2.5 whitespace-nowrap tabular-nums md:flex md:gap-10 md:space-y-0" aria-hidden="true">
      {SIDES.map((side) => {
        const a = amounts(fill, goal, side.id);
        return (
          <div key={side.id}>
            <dt className="flex items-center gap-1.5 text-[.8125rem] md:text-base">
              <span className="size-3.5 border-2 border-espresso" style={{ background: side.colors[0] }} />
              <span>
                <strong>{side.name}</strong> {round1(a.used)}/{a.goal} {side.unit}
              </span>
            </dt>
            <dd className="mt-0.5 text-[clamp(1.15rem,6vw,1.75rem)] leading-tight font-extrabold tracking-tight md:text-4xl">
              {say(fill, goal, side)}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
