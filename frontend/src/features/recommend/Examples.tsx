import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { GUEST } from "../auth/guest";
import { round1 } from "../catalog/format";
import type { Brand, Catalog, Drink } from "../catalog/types";
import { DayReceipt } from "./DayReceipt";
import { byFit, judge, remainingAfter, today } from "./recommend";
import { TopResult } from "./ResultCard";

// 홈의 소개에 넣는 예시 화면. 실제 자료를 추천 화면과 같은 규칙으로 계산한다
const { profile } = GUEST;
const HAD = "starbucks-11";
const MENU = ["compose-01", "starbucks-09", "mega-09", "paik-11"];

function example({ brands, drinks }: Catalog) {
  const had = drinks.filter((d) => d.id === HAD);
  const left = remainingAfter(profile, had);
  const check = (d: Drink, b: Brand) => judge(d, b, profile, left, profile, today());
  return { brands, drinks, had, left, check };
}

export function ReceiptExample({ catalog }: { catalog: Catalog }) {
  const { had, left } = example(catalog);
  return <DayReceipt consumed={had} profile={profile} remaining={left} />;
}

export function MenuExample({ catalog }: { catalog: Catalog }) {
  const { brands, drinks, left, check } = example(catalog);
  const rows = MENU.flatMap((id) => {
    const d = drinks.find((x) => x.id === id);
    const brand = brands.find((b) => b.id === d?.brandId);
    if (!d || !brand) return [];
    const allergy = check(d, brand).checks[2];
    const over = round1((d.sugarG ?? 0) - left.sugarG!);
    // 알레르기를 먼저 보고, 그다음 당류를 본다
    const why = allergy.status !== "pass" ? allergy.value : over > 0 ? `당류 ${over} g 초과` : null;
    return [{ d, brand, why }];
  });
  return (
    <ul className="bg-espresso px-5 py-3 text-white sm:px-7">
      {rows.map(({ d, brand, why }) => (
        <li key={d.id} className="flex items-center gap-4 border-b border-white/15 py-3 last:border-0">
          <DrinkIcon name={d.name} temp={d.temp} className={`h-10 w-9 shrink-0 ${why ? "opacity-40" : ""}`} />
          <span className="min-w-0 flex-1">
            <span className={`font-bold ${why ? "text-white/65 line-through decoration-tangerine decoration-2" : ""}`}>
              {d.name}
            </span>
            <span className="block text-sm text-apricot">{brand.name}</span>
          </span>
          <span className={`shrink-0 ${why ? "text-apricot" : "font-bold text-honey"}`}>{why ?? "조건에 맞아요"}</span>
        </li>
      ))}
    </ul>
  );
}

export function ResultExample({ catalog }: { catalog: Catalog }) {
  const { brands, drinks, check } = example(catalog);
  const top = byFit(brands, drinks, profile, check).results[0];
  return top ? <TopResult result={top} catalog={catalog} /> : null;
}
