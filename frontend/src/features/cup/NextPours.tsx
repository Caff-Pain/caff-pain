import type { Catalog, Drink } from "../catalog/types";
import { DrinkTile } from "./DrinkTile";
import type { Pour } from "./fill";

// 다음 잔을 부어 본다. 다시 누르면 덜어 낸다
export function NextPours({
  catalog,
  pours,
  next,
  onPour,
  wide = false,
}: {
  catalog: Catalog;
  pours: Pour[];
  next: Drink | null;
  onPour: (drink: Drink | null) => void;
  // 넓은 화면에서 한 줄에 놓는다
  wide?: boolean;
}) {
  const brand = (d: Drink) => catalog.brands.find((b) => b.id === d.brandId)?.name;
  return (
    <ul className={`grid grid-cols-2 gap-2 ${wide ? "md:grid-cols-3" : ""}`}>
      {pours.map(({ label, drink }, i) => (
        // 셋이면 마지막 하나는 한 줄을 다 쓴다
        <li key={drink.id} className={i === pours.length - 1 && i % 2 === 0 ? `col-span-2 ${wide ? "md:col-span-1" : ""}` : ""}>
          <DrinkTile
            className="h-full"
            drink={drink}
            note={label.startsWith("같은") ? label : `${brand(drink)}, ${label}`}
            on={drink.id === next?.id}
            onClick={() => onPour(drink.id === next?.id ? null : drink)}
          />
        </li>
      ))}
    </ul>
  );
}
