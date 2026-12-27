import { DrinkIcon } from "../../components/ui/DrinkIcon";
import type { Drink } from "../catalog/types";

// 컵에 부을 음료 하나. 첫 화면과 컵 화면이 같은 모양을 쓴다
export function DrinkTile({ drink, note, on = false, className = "", onClick }: {
  drink: Drink;
  note?: string;
  on?: boolean;
  className?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex min-h-16 w-full items-center gap-2 rounded px-2.5 py-1.5 text-left leading-tight press ${on ? "bg-espresso text-white" : "bg-white hover:bg-butter"} ${className}`}
    >
      <DrinkIcon name={drink.name} temp={drink.temp} className="h-9 w-7 shrink-0" />
      <span className="min-w-0">
        <span className="block text-[.9375rem] font-bold">{drink.name}</span>
        <span className={`mt-0.5 block text-[.8125rem] ${on ? "text-white" : "text-mocha"}`}>{note}</span>
      </span>
    </button>
  );
}
