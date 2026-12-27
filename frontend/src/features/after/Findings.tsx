import { Link } from "react-router";
import { amount } from "../catalog/format";
import { Mentions } from "../catalog/GenRankLink";
import type { Catalog } from "../catalog/types";
import { countLeft, type Goal, isKnown, lattes, stateAfter } from "./after";

// AI가 언급한 수와, 공식 수치로 계산한 결과를 나란히 놓는다
export function Findings({ catalog, goal }: { catalog: Catalog; goal: Goal }) {
  const { brands, drinks } = catalog;
  const rows = lattes(catalog).map((r) => ({ ...r, left: countLeft(r.drink, drinks, goal) }));
  const most = Math.max(1, ...rows.map((r) => r.left));

  return (
    <div className="grid gap-x-12 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
      <section>
        <h2 className="text-2xl font-bold">같은 카페라떼인데 남는 음료가 달라요</h2>
        <p className="mt-2 text-mocha">따뜻한 카페라떼 한 잔을 마신 뒤, 하루 목표 안에서 더 마실 수 있는 음료 수예요.</p>
        <ul className="mt-5 border-t border-espresso">
          {rows.map(({ brand, drink, left }) => (
            <li key={brand.id} className="border-b border-line py-4">
              <div className="flex items-baseline justify-between gap-4">
                <Link to={`/after/${drink.id}`} className="font-bold underline underline-offset-4">
                  {brand.name}
                </Link>
                <p className="shrink-0">
                  <strong className="text-2xl tabular-nums">{left}</strong>개 남음
                </p>
              </div>
              <div className="mt-2 h-3 bg-line" aria-hidden="true">
                <div className="h-full bg-tangerine" style={{ width: `${(left / most) * 100}%` }} />
              </div>
              <p className="mt-2 text-sm text-mocha">
                카페인 {amount(drink.caffeineMg, "mg")}, 당류 {amount(drink.sugarG, "g")}, 컵 {drink.sizeMl} mL,{" "}
                <Mentions brand={brand} catalog={catalog} />
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl font-bold">한 잔만으로 목표를 넘는 음료</h2>
        <p className="mt-2 text-mocha">AI가 많이 언급한 카페라고 두 번째 잔까지 고르기 쉬운 건 아니에요.</p>
        <ul className="mt-5 border-t border-espresso">
          {brands.map((brand) => {
            const own = drinks.filter((d) => d.brandId === brand.id);
            const over = own.filter((d) => stateAfter(null, d, goal) === "erased").length;
            const unknown = own.filter((d) => !isKnown(d)).length;
            return (
              <li key={brand.id} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                <div>
                  <p className="font-bold">{brand.name}</p>
                  {unknown > 0 && <p className="text-sm text-mocha">수치를 공개하지 않은 음료 {unknown}개는 세지 않았어요.</p>}
                </div>
                <p className="shrink-0 tabular-nums">
                  {own.length}개 중 <strong className="text-2xl">{over}</strong>개
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
