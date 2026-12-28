import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { shortName } from "../catalog/format";
import type { Catalog } from "../catalog/types";
import type { Result } from "./types";

// 카페마다 지금 맞는 음료가 몇 개인지. 맞는 순서대로 놓고, 누르면 그 카페의 음료를 보여 준다
export function BrandFit({
  catalog,
  fit,
  selected,
  onSelect,
}: {
  catalog: Catalog;
  fit: { results: Result[]; all: Result[] };
  selected: string;
  onSelect: (brandId: string) => void;
}) {
  const none = catalog.brands.filter((b) => !fit.results.some((r) => r.brand.id === b.id));
  const rows = [...fit.results.map((r) => ({ brand: r.brand, result: r })), ...none.map((brand) => ({ brand, result: null }))];
  return (
    <div className="mt-4">
      <h3 className="mb-2 text-sm font-bold">카페마다 지금 맞는 음료</h3>
      <ul className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}>
        {rows.map(({ brand, result }) => {
          const own = fit.all.filter((r) => r.brand.id === brand.id);
          const fits = own.filter((r) => r.passed === r.checks.length).length;
          const on = brand.id === selected;
          return (
            <li key={brand.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={!result}
                onClick={() => onSelect(brand.id)}
                className={`flex h-full w-full flex-col items-center gap-1 rounded px-0.5 py-2 text-center leading-tight press ${on ? "bg-espresso text-white" : "bg-butter enabled:hover:bg-honey"} disabled:opacity-50`}
              >
                {result ? <DrinkIcon name={result.drink.name} temp={result.drink.temp} className="h-8 w-7" /> : <span className="h-8" />}
                <span className="flex flex-1 items-center text-xs sm:text-sm">{shortName(brand.name)}</span>
                <span className="text-sm font-bold tabular-nums">
                  {fits}
                  <span className="font-normal">/{own.length}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
