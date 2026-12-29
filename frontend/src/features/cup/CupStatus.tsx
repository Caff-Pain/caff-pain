import type { Goal } from "../after/after";
import { LIQUIDS, type LiquidId } from "./colors";
import type { Fill } from "./fill";

type Kind = (typeof LIQUIDS)[number];

const amounts = (fill: Fill, goal: Goal, id: LiquidId) =>
  id === "sugar" ? { used: fill.sugarG, goal: goal.sugarG } : { used: fill.caffeineMg, goal: goal.caffeineMg };

// 하루 목표의 몇 %인지. 넘으면 넘은 양을 말한다
function say(fill: Fill, goal: Goal, { id, unit }: Kind): string {
  const a = amounts(fill, goal, id);
  // 숫자와 단위가 두 줄로 갈라지지 않게 줄바꿈 없는 빈칸을 쓴다
  return a.used > a.goal ? `${Math.max(1, Math.round(a.used - a.goal))}\u00a0${unit} 넘침` : `${Math.round((a.used / a.goal) * 100)}%`;
}

export const sayAll = (fill: Fill, goal: Goal) => LIQUIDS.map((k) => `${k.name} ${say(fill, goal, k)}`).join(", ");

// 화면을 보지 않는 사람에게도 바뀐 결과를 읽어 준다
export function CupStatus({ fill, goal }: { fill: Fill; goal: Goal }) {
  return (
    <p aria-live="polite" className="sr-only">
      {fill.ratio ? `하루 목표 가운데 ${sayAll(fill, goal)}` : "컵이 아직 비어 있어요"}
    </p>
  );
}

// 컵 바로 아래에 적는 "마신 양/하루 목표". next를 주면 한 잔을 더한 양을 화살표로 잇는다
export function Amounts({ fill, next = null, goal, className = "" }: { fill: Fill; next?: Fill | null; goal: Goal; className?: string }) {
  return (
    <dl className={`amounts ${className}`}>
      {LIQUIDS.map((kind) => {
        const a = amounts(fill, goal, kind.id);
        const to = next && amounts(next, goal, kind.id).used;
        return (
          <div key={kind.id}>
            <dt>
              <svg viewBox="0 0 20 16" aria-hidden="true">
                <path d="M0 5Q5 1 10 5T20 5V16H0Z" fill={kind.color} />
                <path d="M0 5Q5 1 10 5T20 5" fill="none" stroke={kind.line} strokeWidth="3.5" />
              </svg>
              {kind.name}
            </dt>
            <dd>
              <span className={kind.id}>
                {a.used}
                {to !== null && to !== a.used && (
                  <>
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">에서 </span>
                    <strong>{to}</strong>
                  </>
                )}
              </span>
              /{a.goal} {kind.unit}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
