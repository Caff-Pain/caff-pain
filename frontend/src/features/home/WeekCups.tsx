import { Link } from "react-router";
import type { Goal } from "../after/after";
import type { Drink } from "../catalog/types";
import { fill } from "../cup/fill";
import type { DayLog } from "../log/dayLog";

const LABELS = ["6일 전", "5일 전", "4일 전", "3일 전", "그저께", "어제", "오늘"];

// 지난 7일을 하루에 한 컵씩 늘어놓는다. 내일 다시 열면 컵이 하나 더 채워진다
export function WeekCups({ days, find, goal }: { days: DayLog[]; find: (ids: string[]) => Drink[]; goal: Goal }) {
  const cups = LABELS.map((label, i) => ({ label, cup: fill(find((days[i]?.entries ?? []).map((e) => e.id)), goal) }));
  const filled = cups.filter((c) => c.cup.ratio > 0);
  const over = filled.filter((c) => c.cup.over.length).length;
  return (
    <section className="week" aria-labelledby="week-title">
      <div>
        <h2 id="week-title">{filled.length ? `7일 중 ${filled.length}일 채웠고, ${over ? `${over}일 넘쳤어요` : "한 번도 안 넘쳤어요"}` : "내일은 새 컵이 나와요"}</h2>
        <p>
          자정마다 새 컵으로 바뀌고 지난 7일이 여기 남아요. GenRank.com은 매주 다시 측정하니, 새 측정이 나오면 추천 순서가 바뀌고 무엇이 달라졌는지 맨 위에서 알려 드려요.
        </p>
        <Link to="/log">기록 보기</Link>
      </div>
      {/* 기록이 없는 사람에게 빈 컵 일곱 개를 늘어놓지 않는다 */}
      {filled.length > 0 && (
        <ol>
          {cups.map(({ label, cup }) => {
            const [caffeine, sugar] = [Math.min(cup.ratios.caffeine, 1), Math.min(cup.ratios.sugar, 1)].map((r) => 44 - r * 32);
            const [back, front] = caffeine < sugar ? [["#6b4636", caffeine], ["#ff7a45", sugar]] : [["#ff7a45", sugar], ["#6b4636", caffeine]];
            return (
              <li key={label}>
                <svg viewBox="0 0 40 50" aria-hidden="true">
                  <clipPath id={`week-${label.replace(" ", "")}`}>
                    <path d="M4 5H36L31.500 46H8.500Z" />
                  </clipPath>
                  <path d="M4 5H36L31.500 46H8.500Z" fill="#fff" />
                  {cup.ratio > 0 && (
                    <g clipPath={`url(#week-${label.replace(" ", "")})`}>
                      {[back, front].map(([color, y]) => (
                        <rect key={color} x="0" y={y} width="40" height="50" fill={String(color)} />
                      ))}
                    </g>
                  )}
                  <path d="M4 5H36L31.500 46H8.500Z" fill="none" stroke={cup.over.length ? "#a83a12" : "#24130e"} strokeWidth="3" strokeLinejoin="round" />
                </svg>
                <span>{label}</span>
                <span className="sr-only">
                  카페인 {cup.caffeineMg} mg, 당류 {cup.sugarG} g
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
