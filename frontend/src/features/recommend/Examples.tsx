import { useEffect, useState } from "react";
import { GUEST } from "../auth/guest";
import type { Brand, Catalog, Drink } from "../catalog/types";
import { byAiOrder, byFit, judge, remainingAfter, today } from "./recommend";
import { useStart } from "./useStart";
import { NextSteps, TopResult } from "./ResultCard";

// 홈의 소개에 넣는 예시. 실제 자료를 추천 화면과 같은 규칙으로 계산한다
const { profile } = GUEST;
const HAD = "starbucks-11";

function example({ brands, drinks }: Catalog, date: string) {
  const had = drinks.filter((d) => d.id === HAD);
  const left = remainingAfter(profile, had);
  const check = (d: Drink, b: Brand) => judge(d, b, profile, left, profile, date);
  return { brands, drinks, check };
}

// 같은 사람에게 AI 추천 순서와 맞는 순서를 나란히
export function CompareExample({ catalog }: { catalog: Catalog }) {
  const start = useStart();
  // 미리 만든 HTML과 같은 날짜로 그린 다음에 오늘 날짜로 다시 계산한다
  const [date, setDate] = useState(catalog.toWeek);
  useEffect(() => setDate(today()), []);
  const { brands, drinks, check } = example(catalog, date);
  const before = byAiOrder(brands, drinks, check)[0];
  const after = byFit(brands, drinks, profile, check).results[0];
  if (!before || !after) return <p className="font-bold">음료 정보를 다시 확인하고 있어서 지금은 예시를 보여 드릴 수 없어요.</p>;
  return (
    <div className="grid gap-x-8 gap-y-10 md:grid-cols-2">
      <div>
        <p className="mb-3 text-lg font-bold">AI가 많이 추천한 카페부터 보면</p>
        <TopResult result={before} catalog={catalog} />
      </div>
      <div>
        <p className="mb-3 text-lg font-bold">아까 마신 거까지 빼고 고르면</p>
        <TopResult result={after} catalog={catalog}>
          <NextSteps result={after} allergies={profile.health.allergies} onDrink={() => start("drank", [after.drink.id])} />
        </TopResult>
      </div>
    </div>
  );
}
