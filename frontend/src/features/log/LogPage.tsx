import { useEffect, useState } from "react";
import { ButtonLink } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { usePageTitle } from "../../lib/usePageTitle";
import { ShareButton } from "../after/ShareButton";
import { useAuth } from "../auth/AuthContext";
import { WithCatalog } from "../catalog/CatalogContext";
import type { Catalog, Drink } from "../catalog/types";
import { Amounts, sayAll } from "../cup/CupStatus";
import { fill, goalOf } from "../cup/fill";
import { TodayCup } from "../cup/TodayCup";
import { type Entry, lastDates, today, useLog } from "./dayLog";
import { LogDialog } from "./LogDialog";
import { toChartDays, WeekChart } from "./WeekChart";

// "10:47"을 "오전 10:47"로
export function clock(at: string | null): string {
  if (!at) return "시각 기록 없음";
  const [hour, minute] = at.split(":").map(Number);
  return `${hour < 12 ? "오전" : "오후"} ${hour % 12 || 12}:${String(minute).padStart(2, "0")}`;
}

// 날마다 마신 음료. 컴퓨터에서는 왼쪽에 그날의 컵이 함께 나온다
export function LogPage() {
  usePageTitle("기록");
  return <WithCatalog>{(catalog) => <Log catalog={catalog} />}</WithCatalog>;
}

function Log({ catalog }: { catalog: Catalog }) {
  const { account } = useAuth();
  const log = useLog();
  // 미리 만든 HTML에는 날짜를 넣지 않는다
  const [date, setDate] = useState("");
  useEffect(() => setDate(today()), []);
  const [open, setOpen] = useState<number | null>(null);

  const goal = goalOf(account?.profile);
  const rows = log.of(date).flatMap((entry: Entry, index) => {
    const drink = catalog.drinks.find((d) => d.id === entry.id);
    return drink ? [{ entry, index, drink }] : [];
  });
  const drinks = rows.map((r) => r.drink);
  const used = fill(drinks, goal);
  const brandOf = (d: Drink) => catalog.brands.find((b) => b.id === d.brandId);
  const chosen = rows.find((r) => r.index === open);
  const dates = date ? lastDates() : [];
  const week = toChartDays(log.days, catalog.drinks);
  const isToday = date === today();

  return (
    <div className="home">
      <section className="home-cup pc-only" aria-label="이날의 컵">
        <TodayCup fill={used} last={drinks.at(-1) ?? null} goal={goal} />
      </section>
      <section className="home-next">
        <div className="log-head">
          <h1>기록</h1>
          <input
            type="date"
            aria-label="날짜"
            value={date}
            min={dates[0]}
            max={dates.at(-1)}
            onChange={(e) => {
              if (dates.includes(e.target.value)) setDate(e.target.value);
            }}
          />
        </div>
        {rows.length ? (
          <>
            <ul>
              {rows.map(({ entry, index, drink }) => (
                <li key={`${index}-${entry.id}`}>
                  <button type="button" onClick={() => setOpen(index)} className="log-row">
                    <DrinkIcon name={drink.name} temp={drink.temp} className="h-14 w-11 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <b className="block text-lg leading-tight">{drink.name}</b>
                      <span className="mt-1 block text-sm text-mocha">
                        {clock(entry.at)}, {brandOf(drink)?.name}
                      </span>
                    </span>
                    <span className="log-more">상세 보기</span>
                  </button>
                </li>
              ))}
            </ul>
            <Amounts fill={used} goal={goal} className="mt-4 phone-only" />
            {isToday && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <ButtonLink to="/">다음 음료 추천 보기</ButtonLink>
                <ShareButton path={`/?d=${drinks.map((d) => d.id).join(",")}`} text={`오늘의 컵, 하루 목표 가운데 ${sayAll(used, goal)}`} />
              </div>
            )}
          </>
        ) : (
          <div className="py-8">
            <p className="text-lg font-bold">{!date || isToday ? "오늘은 아직 기록이 없어요" : "이날은 기록이 없어요"}</p>
            <p className="mt-1">마신 음료를 추가하면 시각과 함께 여기에 남아요.</p>
            <ButtonLink to="/" className="mt-4">
              마신 음료 고르기
            </ButtonLink>
          </div>
        )}
        <div className="mt-8 border-t border-line pt-5">
          <h2 className="mb-3 text-lg font-bold">지난 7일</h2>
          {week.some((d) => d.drinks.length) ? (
            <WeekChart days={week} goals={{ sugarGoalG: goal.sugarG, caffeineGoalMg: goal.caffeineMg }} />
          ) : (
            <p>하루에 얼마나 마셨는지 요일마다 견주어 볼 수 있어요.</p>
          )}
          <p className="mt-2 text-sm text-mocha">이 기기에만 저장하고, 7일이 지난 기록은 지워요.</p>
        </div>
      </section>
      {chosen && open !== null && (
        <LogDialog
          key={open}
          catalog={catalog}
          entry={chosen.entry}
          drink={chosen.drink}
          avoid={account?.profile.health.allergies ?? []}
          onReplace={(d) => log.replace(date, open, d.id)}
          onRemove={() => log.remove(date, open)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
