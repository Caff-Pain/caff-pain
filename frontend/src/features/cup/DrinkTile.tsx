import { DrinkIcon } from "../../components/ui/DrinkIcon";
import type { Drink } from "../catalog/types";

// 컵에 부을 음료 하나. 첫 화면과 컵 화면이 같은 모양을 쓴다
export function DrinkTile({ drink, note, on = false, onClick }: {
  drink: Drink;
  note?: string;
  on?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`drink press ${on ? "" : "hover:bg-butter!"}`}
    >
      <DrinkIcon name={drink.name} temp={drink.temp} className="h-9 w-7 shrink-0" />
      <span className="min-w-0">
        <b>{drink.name}</b>
        <small>{note}</small>
      </span>
    </button>
  );
}
