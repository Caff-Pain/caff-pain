import type { Drink } from "../catalog/types";
import { round1 } from "../catalog/format";
import type { DayLog } from "./dayLog";

export interface ChartDay {
  label: string;
  drinks: Drink[];
}

interface Goals {
  sugarGoalG: number | null;
  caffeineGoalMg: number | null;
}

// 목표의 1.5배까지만 그린다
const TOP = 1.5;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const toChartDays = (days: DayLog[], drinks: Drink[]): ChartDay[] =>
  days.map(({ date, entries }) => ({
    label: WEEKDAYS[new Date(date).getUTCDay()],
    drinks: entries.flatMap(({ id }) => drinks.find((d) => d.id === id) ?? []),
  }));

const sum = (drinks: Drink[], key: "sugarG" | "caffeineMg") => round1(drinks.reduce((n, d) => n + (d[key] ?? 0), 0));

// 목표를 정하지 않은 값은 그리지 않는다
function Bar({ used, goal, color }: { used: number; goal: number | null; color: string }) {
  if (goal === null) return null;
  const height = Math.min(used / (goal || 1), TOP) / TOP;
  return (
    <span className="flex h-full w-3 items-end sm:w-4">
      <span className={`w-full ${used > goal ? "bg-rust" : color}`} style={{ height: `${height * 100}%` }} />
    </span>
  );
}

// 7일 동안 마신 당류와 카페인. 가로줄이 하루 목표다
export function WeekChart({ days, goals }: { days: ChartDay[]; goals: Goals }) {
  const { sugarGoalG, caffeineGoalMg } = goals;
  if (sugarGoalG === null && caffeineGoalMg === null) return <p>하루 목표를 정하면 7일 동안 얼마나 마셨는지 볼 수 있어요.</p>;
  const recorded = days.filter((d) => d.drinks.length);
  const isOver = (d: ChartDay) =>
    sum(d.drinks, "sugarG") > (sugarGoalG ?? Infinity) || sum(d.drinks, "caffeineMg") > (caffeineGoalMg ?? Infinity);
  const over = recorded.filter(isOver).length;

  return (
    <div>
      <ul className="relative grid grid-cols-7 border-b border-espresso">
        <li
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-mocha"
          style={{ bottom: `${100 / TOP}%` }}
        />
        {days.map((d, i) => (
          <li key={i} className="flex h-32 items-end justify-center gap-1">
            <Bar used={sum(d.drinks, "sugarG")} goal={sugarGoalG} color="bg-tangerine" />
            <Bar used={sum(d.drinks, "caffeineMg")} goal={caffeineGoalMg} color="bg-mocha" />
            <span className="sr-only">
              {d.label}요일 {d.drinks.length}잔, 당류 {sum(d.drinks, "sugarG")} g, 카페인 {sum(d.drinks, "caffeineMg")} mg
            </span>
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-7 text-center text-sm" aria-hidden="true">
        {days.map((d, i) => (
          <li key={i} className="pt-1">
            <span className="font-bold">{d.label}</span>
            <span className="block text-mocha">{d.drinks.length ? `${d.drinks.length}잔` : "-"}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-4 text-sm text-mocha" aria-hidden="true">
        <Key color="bg-tangerine" text="당류" />
        <Key color="bg-mocha" text="카페인" />
        <Key color="bg-rust" text="목표를 넘음" />
        <span>점선은 하루 목표</span>
      </p>
      <p className="mt-2">
        {recorded.length}일 기록했고, 목표를 넘은 날은 <strong>{over}일</strong>이에요.
      </p>
    </div>
  );
}

function Key({ color, text }: { color: string; text: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-3 ${color}`} />
      {text}
    </span>
  );
}
