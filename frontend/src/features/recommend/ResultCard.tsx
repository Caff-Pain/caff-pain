import { type ReactNode, useState } from "react";
import { Button } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { amount } from "../catalog/format";
import { Mentions } from "../catalog/GenRankLink";
import type { Catalog } from "../catalog/types";
import type { Allergen } from "../profile/types";
import { OrderCard } from "./OrderCard";
import type { Check, Result } from "./types";

const MARKS = {
  pass: { label: "맞음", color: "text-tangerine", path: <circle cx="12" cy="12" r="8" /> },
  fail: { label: "맞지 않음", color: "text-mocha", path: <path d="M5 5l14 14M19 5L5 19" /> },
  unknown: { label: "확인할 수 없음", color: "text-mocha", path: <path d="M5 12h14" /> },
};

const next = "inline-flex min-h-11 items-center font-bold underline underline-offset-4";

// 여섯 조건을 한 줄 표로 보여 준다
function Checks({ checks }: { checks: Check[] }) {
  return (
    <ul className="grid grid-cols-3 gap-px border-b border-line bg-line @lg:grid-cols-6">
      {checks.map((c, i) => {
        const mark = MARKS[c.status];
        return (
          <li key={c.label} className="bg-white px-1 py-3 text-center text-sm">
            <span className="text-mocha">{c.label}</span>
            <svg
              viewBox="0 0 24 24"
              className={`mx-auto my-1 size-6 animate-stamp ${mark.color}`}
              style={{ animationDelay: `${i * 40}ms` }}
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {mark.path}
            </svg>
            <span className="block font-bold">{c.value}</span>
            <span className="sr-only">{mark.label}</span>
          </li>
        );
      })}
    </ul>
  );
}

// 결과를 본 다음에 할 일. 주문하고, 매장을 찾고, 마신 뒤에 기록한다
export function NextSteps({ result, allergies, onDrink }: { result: Result; allergies: Allergen[]; onDrink: () => void }) {
  const [ordering, setOrdering] = useState(false);
  const { brand, drink } = result;
  return (
    <>
      <div className="mt-4 grid gap-2 @sm:grid-cols-2">
        <Button className="w-full" onClick={() => setOrdering(true)}>
          주문할 때 보여 주기
        </Button>
        <Button variant="outline" className="w-full" onClick={onDrink}>
          이걸 마셨어요
        </Button>
      </div>
      <div className="flex flex-wrap gap-x-5 py-2">
        <a href={`https://map.kakao.com/link/search/${encodeURIComponent(brand.name)}`} className={next}>
          가까운 {brand.name} 찾기
        </a>
        <a href={drink.url} className={next}>
          공식 메뉴에서 확인
        </a>
      </div>
      <OrderCard
        result={result}
        allergies={allergies}
        open={ordering}
        onClose={() => setOrdering(false)}
        onDrink={() => {
          setOrdering(false);
          onDrink();
        }}
      />
    </>
  );
}

// 맨 위에 놓는 첫 번째 결과
export function TopResult({ result, catalog, children }: { result: Result; catalog: Catalog; children?: ReactNode }) {
  const { brand, drink, checks, passed } = result;
  const all = passed === checks.length;
  return (
    <article className="@container">
      {/* 여섯 조건이 모두 맞을 때만 색이 바뀐다 */}
      <div className={`grid items-center gap-x-8 gap-y-3 px-5 py-6 @lg:grid-cols-[auto_1fr] @lg:px-7 ${all ? "bg-tangerine" : "bg-butter"}`}>
        <p className="leading-none">
          <strong className="text-7xl font-extrabold tracking-tight tabular-nums @lg:text-8xl">
            {passed}
            <span className="text-4xl @lg:text-5xl">/{checks.length}</span>
          </strong>
          <span className="mt-2 block font-bold">{all ? "조건이 모두 맞아요" : "맞는 조건"}</span>
        </p>
        <div className="flex min-w-0 items-center gap-4">
          <DrinkIcon name={drink.name} temp={drink.temp} className="h-20 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xl font-bold @lg:text-2xl">{drink.name}</h3>
            <p className="mt-0.5">
              {brand.name}, <Mentions brand={brand} catalog={catalog} />
            </p>
          </div>
        </div>
      </div>
      <Checks key={drink.id} checks={checks} />
      {children}
    </article>
  );
}

// 그 아래에 놓는 한 줄 결과. order를 주면 앞의 결과부터 차례로 나타난다
export function ResultRow({ result, order }: { result: Result; order?: number }) {
  const { brand, drink, checks, passed } = result;
  const missing = checks.filter((c) => c.status !== "pass").map((c) => `${c.label} ${c.value}`);
  return (
    <li
      className={`flex items-center gap-4 border-b border-line py-3 ${order === undefined ? "" : "animate-rise"}`}
      style={order === undefined ? undefined : { animationDelay: `${Math.min(order, 6) * 40}ms` }}
    >
      <DrinkIcon name={drink.name} temp={drink.temp} className="h-11 w-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-bold">{drink.name}</p>
        <p className="text-sm text-mocha">
          {brand.name}, 당류 {amount(drink.sugarG, "g")}, 카페인 {amount(drink.caffeineMg, "mg")}
        </p>
        {missing.length > 0 && <p className="text-sm text-rust">안 맞는 조건: {missing.join(" / ")}</p>}
      </div>
      <p className="shrink-0 font-bold tabular-nums">{passed}/6</p>
    </li>
  );
}
