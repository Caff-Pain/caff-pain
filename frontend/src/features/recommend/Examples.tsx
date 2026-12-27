import { GUEST } from "../auth/guest";
import type { Brand, Catalog, Drink } from "../catalog/types";
import { byAiOrder, byFit, judge, remainingAfter, today } from "./recommend";
import { TopResult } from "./ResultCard";

// 홈의 소개에 넣는 예시. 실제 자료를 추천 화면과 같은 규칙으로 계산한다
const { profile } = GUEST;
const HAD = "starbucks-11";

function example({ brands, drinks }: Catalog) {
  const had = drinks.filter((d) => d.id === HAD);
  const left = remainingAfter(profile, had);
  const check = (d: Drink, b: Brand) => judge(d, b, profile, left, profile, today());
  return { brands, drinks, check };
}

// 같은 사람의 반영하기 전과 후
export function CompareExample({ catalog }: { catalog: Catalog }) {
  const { brands, drinks, check } = example(catalog);
  const before = byAiOrder(brands, drinks, check)[0];
  const after = byFit(brands, drinks, profile, check).results[0];
  if (!before || !after) return null;
  return (
    <div className="grid gap-x-8 gap-y-10 md:grid-cols-2">
      <div>
        <p className="mb-3 text-lg font-bold">AI가 많이 추천한 카페부터 보면</p>
        <TopResult result={before} catalog={catalog} />
      </div>
      <div>
        <p className="mb-3 text-lg font-bold">아까 마신 거까지 반영하면</p>
        <TopResult result={after} catalog={catalog} />
      </div>
    </div>
  );
}
