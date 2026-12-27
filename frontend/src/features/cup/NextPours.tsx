import type { Catalog, Drink } from "../catalog/types";
import type { Pour } from "./fill";

// 다음 잔을 부어 본다. 다시 누르면 덜어 낸다
export function NextPours({
  catalog,
  pours,
  next,
  onPour,
}: {
  catalog: Catalog;
  pours: Pour[];
  next: Drink | null;
  onPour: (drink: Drink | null) => void;
}) {
  return (
    <ul className="grid gap-x-3 border-t border-espresso sm:grid-cols-3">
      {pours.map(({ label, drink }) => {
        const on = drink.id === next?.id;
        return (
          <li key={drink.id} className="border-b border-espresso/25 sm:border-b-0">
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onPour(on ? null : drink)}
              className={`flex min-h-14 w-full items-center justify-between gap-3 px-2 py-2 text-left leading-snug press sm:h-full sm:items-start ${on ? "bg-espresso text-white" : "hover:bg-butter"}`}
            >
              <span>
                <span className="block text-sm">{label}</span>
                <span className="block font-bold">
                  {catalog.brands.find((b) => b.id === drink.brandId)?.name} {drink.name}
                </span>
              </span>
              <span className="shrink-0 text-sm font-bold underline underline-offset-4">{on ? "덜기" : "붓기"}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
