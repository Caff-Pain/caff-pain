import { useState } from "react";
import { Link } from "react-router";
import { RadioGroup } from "../../components/ui/Choice";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { isKnown } from "../after/after";
import { amount } from "./format";
import type { Catalog, Drink } from "./types";

type Sort = "menu" | "sugarG" | "caffeineMg";

const SORTS: { value: Sort; label: string }[] = [
  { value: "menu", label: "메뉴 순서" },
  { value: "sugarG", label: "당류 적은 순" },
  { value: "caffeineMg", label: "카페인 적은 순" },
];

function allergyText(d: Drink): string {
  if (d.allergens === null) return "알레르기 정보 없음";
  const parts = [d.allergens.length ? `${d.allergens.join(", ")} 포함` : "알레르기 성분 표시 없음"];
  if (d.mayContain.length) parts.push(`섞일 수 있음: ${d.mayContain.join(", ")}`);
  return parts.join(" / ");
}

// 공개하지 않은 값은 맨 뒤에 둔다
function sorted(drinks: Drink[], by: Sort): Drink[] {
  if (by === "menu") return drinks;
  return [...drinks].sort((a, b) => (a[by] ?? Infinity) - (b[by] ?? Infinity));
}

function Bar({ label, value, unit, max, color }: { label: string; value: number | null; unit: string; max: number; color: string }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-mocha">{label}</span>
        <span className="text-base font-bold tabular-nums">{amount(value, unit)}</span>
      </p>
      <div className={`mt-1 h-2.5 ${value === null ? "border border-dashed border-[#c9b5ab]" : "bg-line"}`} aria-hidden="true">
        {value !== null && <div className={`h-full ${color}`} style={{ width: `${(value / max) * 100}%` }} />}
      </div>
    </div>
  );
}

// 음료의 공식 수치 목록
export function DrinkList({ drinks, catalog, showBrand = false }: { drinks: Drink[]; catalog: Catalog; showBrand?: boolean }) {
  const [sort, setSort] = useState<Sort>("menu");
  // 어느 페이지에서나 막대 길이가 같은 뜻이 되도록 모든 음료의 최댓값에 맞춘다
  const max = (key: "sugarG" | "caffeineMg") => Math.max(1, ...catalog.drinks.map((d) => d[key] ?? 0));
  const maxSugar = max("sugarG");
  const maxCaffeine = max("caffeineMg");

  return (
    <>
      <div role="group" aria-label="정렬">
        <RadioGroup name="drink-sort" value={sort} onChange={setSort} options={SORTS} />
      </div>
      <p className="mt-3 mb-5 text-sm text-mocha">
        막대가 길수록 많이 들어 있어요. 음료 {catalog.drinks.length}개 중 가장 많은 값이 끝까지 찬 막대예요.
      </p>
      <ul className="border-t border-espresso">
        {sorted(drinks, sort).map((d) => (
          <li
            key={d.id}
            className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-3 border-b border-line py-4 md:grid-cols-[2.5rem_1fr_22rem] md:items-center"
          >
            <DrinkIcon name={d.name} temp={d.temp} className="h-11 w-10 self-start" />
            <div className="min-w-0">
              <h3 className="text-lg font-bold">{d.name}</h3>
              <p className="text-sm text-mocha">
                {showBrand && `${catalog.brands.find((b) => b.id === d.brandId)?.name}, `}
                {d.temp === "hot" ? "따뜻함" : "아이스"}, 컵 {d.sizeMl} mL
              </p>
              <p className="text-sm text-mocha">{allergyText(d)}</p>
              <a href={d.url} className="inline-block py-1 text-sm text-mocha underline underline-offset-4">
                공식 메뉴<span className="sr-only">에서 {d.name} 보기</span> ({d.checkedAt.replaceAll("-", ".")} 확인)
              </a>
              {isKnown(d) && (
                <Link to={`/after/${d.id}`} className="ml-4 inline-block py-1 text-sm font-bold underline underline-offset-4">
                  마시면 남는 음료<span className="sr-only"> 보기: {d.name}</span>
                </Link>
              )}
            </div>
            <div className="col-span-2 grid grid-cols-2 gap-5 md:col-span-1">
              <Bar label="당류" value={d.sugarG} unit="g" max={maxSugar} color="bg-tangerine" />
              <Bar label="카페인" value={d.caffeineMg} unit="mg" max={maxCaffeine} color="bg-mocha" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
