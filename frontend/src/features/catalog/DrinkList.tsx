import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { amount } from "./format";
import type { Catalog, Drink } from "./types";

function allergyText(d: Drink): string {
  if (d.allergens === null) return "알레르기 정보 없음";
  const parts = [d.allergens.length ? `${d.allergens.join(", ")} 포함` : "알레르기 성분 표시 없음"];
  if (d.mayContain.length) parts.push(`섞일 수 있음: ${d.mayContain.join(", ")}`);
  return parts.join(" / ");
}

// 음료의 공식 수치 목록
export function DrinkList({ drinks, catalog, showBrand = false }: { drinks: Drink[]; catalog: Catalog; showBrand?: boolean }) {
  return (
    <ul className="border-t border-espresso">
      {drinks.map((d) => (
        <li key={d.id} className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-1 border-b border-line py-4 sm:grid-cols-[2.5rem_1fr_auto]">
          <DrinkIcon name={d.name} temp={d.temp} className="h-11 w-10" />
          <div className="min-w-0">
            <h3 className="font-bold">{d.name}</h3>
            <p className="text-sm text-mocha">
              {showBrand && `${catalog.brands.find((b) => b.id === d.brandId)?.name}, `}
              {d.temp === "hot" ? "따뜻함" : "아이스"}, 컵 {d.sizeMl} mL
            </p>
            <p className="text-sm text-mocha">{allergyText(d)}</p>
          </div>
          <div className="col-start-2 sm:col-start-3 sm:text-right">
            <p className="font-bold tabular-nums">
              당류 {amount(d.sugarG, "g")}, 카페인 {amount(d.caffeineMg, "mg")}
            </p>
            <a href={d.url} className="inline-block py-1 text-sm text-mocha underline underline-offset-4">
              공식 메뉴<span className="sr-only">에서 {d.name} 보기</span> ({d.checkedAt.replaceAll("-", ".")} 확인)
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
