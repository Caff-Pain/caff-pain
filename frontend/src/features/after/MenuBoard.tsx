import { Mentions } from "../catalog/GenRankLink";
import type { Catalog, Drink } from "../catalog/types";
import { countLeft, type Goal, isKnown, type State, stateAfter } from "./after";

const LOOK: Record<State, string> = {
  left: "font-bold text-honey",
  erased: "text-white/65",
  unknown: "text-white/65",
};
const SAID: Record<State, string> = {
  left: "남은 음료",
  erased: "지워진 음료",
  unknown: "수치를 공개하지 않은 음료",
};

// 카페 메뉴판. 음료를 누르면 그 한 잔 때문에 못 마시게 된 음료에 줄이 그어진다
export function MenuBoard({
  catalog,
  first,
  goal,
  onPick,
}: {
  catalog: Catalog;
  first: Drink | null;
  goal: Goal;
  onPick: (drink: Drink) => void;
}) {
  const { brands, drinks } = catalog;
  const left = countLeft(first, drinks, goal);
  const firstBrand = brands.find((b) => b.id === first?.brandId);

  return (
    <div className="on-dark bg-espresso text-white">
      <div className="sticky top-16 z-10 flex items-center justify-between gap-4 border-b border-white/25 bg-espresso px-4 py-3 sm:px-7">
        <p className="min-w-0 leading-snug">
          {first ? (
            <>
              <span className="block text-sm text-apricot">{firstBrand?.name}</span>
              <strong>{first.name} 한 잔 뒤</strong>
            </>
          ) : (
            <strong>메뉴판에서 마신 음료를 눌러 보세요</strong>
          )}
        </p>
        <p className="shrink-0 whitespace-nowrap" aria-live="polite">
          {drinks.length}개 중{" "}
          <strong key={left} className="inline-block animate-stamp text-4xl font-extrabold text-honey tabular-nums sm:text-5xl">
            {left}
          </strong>
          개 남음
        </p>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-7 px-4 py-6 sm:gap-x-8 sm:px-7 md:grid-cols-3 lg:grid-cols-5">
        {brands.map((brand) => {
          const own = drinks.filter((d) => d.brandId === brand.id);
          return (
            <section key={brand.id} aria-label={brand.name}>
              <h3 className="text-lg font-bold">{brand.name}</h3>
              <p className="mb-2 text-sm text-apricot [&_a]:hover:text-honey">
                <Mentions brand={brand} catalog={catalog} />
              </p>
              <ul>
                {own.map((d, i) => {
                  const state = stateAfter(first, d, goal);
                  const picked = d.id === first?.id;
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        disabled={!isKnown(d)}
                        aria-pressed={picked}
                        onClick={() => onPick(d)}
                        className={`-mx-2 min-h-11 w-[calc(100%+1rem)] px-2 py-1.5 text-left leading-snug press enabled:hover:bg-white/10 ${
                          picked ? "bg-tangerine! font-bold text-espresso" : LOOK[state]
                        }`}
                      >
                        <span
                          className="strike"
                          data-on={state === "erased" && !picked}
                          style={{ transitionDelay: `${i * 25}ms` }}
                        >
                          {d.name}
                        </span>
                        {state === "unknown" && <span className="block text-sm">수치 비공개</span>}
                        <span className="sr-only">{picked ? "마신 음료" : SAID[state]}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
