import { type ReactNode, useState } from "react";
import { Button } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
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
    <ul className="grid grid-cols-6 gap-px border-b border-line bg-line">
      {checks.map((c, i) => {
        const mark = MARKS[c.status];
        return (
          <li key={c.label} className="bg-white px-0.5 py-2.5 text-center text-xs leading-tight @lg:text-sm">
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

// 확인한 지 오래된 수치로 골랐을 때 함께 보여 준다
export function OldNote({ days }: { days: number }) {
  return (
    <p className="mt-3 bg-apricot px-4 py-3 text-sm">
      <strong>공식 메뉴를 확인한 지 {days}일 지났어요.</strong> 그사이 바뀌었을 수 있으니, 알레르기 성분은 주문할 때 매장에 꼭 확인해 주세요.
    </p>
  );
}

// 결과를 본 다음에 할 일. 주문하고, 매장을 찾고, 마신 뒤에 기록한다
export function NextSteps({ result, allergies, onDrink }: { result: Result; allergies: Allergen[]; onDrink: () => void }) {
  const [ordering, setOrdering] = useState(false);
  const { brand, drink } = result;
  return (
    <>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button className="w-full px-1!" onClick={() => setOrdering(true)}>
          주문할 때 보여 주기
        </Button>
        <Button variant="outline" className="w-full px-1!" onClick={onDrink}>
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
      <div className={`grid grid-cols-[auto_1fr] items-center gap-x-5 px-4 py-4 @lg:gap-x-8 @lg:px-7 @lg:py-6 ${all ? "bg-tangerine" : "bg-butter"}`}>
        <p className="leading-none">
          <strong className="text-5xl font-extrabold tracking-tight tabular-nums @lg:text-8xl">
            {passed}
            <span className="text-2xl @lg:text-5xl">/{checks.length}</span>
          </strong>
          <span className="mt-1.5 block text-sm font-bold @lg:text-base">{all ? "모두 맞아요" : "맞는 조건"}</span>
        </p>
        <div className="flex min-w-0 items-center gap-3 @lg:gap-4">
          <DrinkIcon name={drink.name} temp={drink.temp} className="h-14 shrink-0 @lg:h-20" />
          <div className="min-w-0">
            <h3 className="text-lg leading-tight font-bold @lg:text-2xl">{drink.name}</h3>
            <p className="mt-0.5 text-sm @lg:text-base">
              {brand.name}, <Mentions brand={brand} catalog={catalog} />
            </p>
          </div>
        </div>
      </div>
      <Checks key={drink.id} checks={checks} />
      {result.daysOld !== null && <OldNote days={result.daysOld} />}
      {children}
    </article>
  );
}
