import { Link } from "react-router";
import { GenRankSource, Mentions } from "../catalog/GenRankLink";
import type { Catalog } from "../catalog/types";
import { countLeft, DAY_GOAL, lattes } from "./after";

// AI 답변에 가장 많이 나온 카페와, 라떼 한 잔 뒤에 음료가 가장 많이 남는 카페를 나란히 놓는다
export function TopFact({ catalog }: { catalog: Catalog }) {
  const cups = lattes(catalog).map((r) => ({ ...r, left: countLeft(r.drink, catalog.drinks, DAY_GOAL) }));
  const said = [...cups].sort((a, b) => b.brand.answers - a.brand.answers)[0];
  const many = [...cups].sort((a, b) => b.left - a.left)[0];
  if (!said || !many || said.left >= many.left) return null;
  return (
    <section className="mb-8 bg-honey px-5 py-6 sm:px-8" aria-label="자료에서 찾은 사실">
      <h2 className="text-xl leading-snug font-extrabold sm:text-2xl">AI가 가장 많이 말한 카페에서 라떼를 마시면, 두 번째 잔은 {said.left}개만 남아요</h2>
      <ul className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {[said, many].map(({ brand, drink, left }) => (
          <li key={brand.id} className="border-t-2 border-espresso pt-3">
            <p className="flex items-baseline justify-between gap-3">
              <Link to={`/after/${drink.id}`} className="font-bold underline underline-offset-4">
                {brand.name} {drink.name}
              </Link>
              <span className="shrink-0">
                <strong className="text-2xl font-extrabold tabular-nums">{left}</strong>개 남음
              </span>
            </p>
            <p className="mt-1 text-sm">
              <Mentions brand={brand} />
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        음료 {catalog.drinks.length}개를 하루 목표 당류 {DAY_GOAL.sugarG} g, 카페인 {DAY_GOAL.caffeineMg} mg과 견주었어요. 컵 크기는 {said.drink.sizeMl} mL와{" "}
        {many.drink.sizeMl} mL로 달라요.
      </p>
      <GenRankSource catalog={catalog} />
    </section>
  );
}
