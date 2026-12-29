import { round1 } from "../catalog/format";
import type { Brand, Catalog, Drink } from "../catalog/types";
import type { Fill } from "../cup/fill";
import type { Goal } from "../after/after";
import { hasDiabetes } from "../profile/rules";
import type { Allergen, Health } from "../profile/types";

const COUNT = 5;
// 기록이 없는 사람에게 먼저 권하는 기본 음료
const BASICS = ["아메리카노", "카페라떼", "바닐라라떼", "디카페인아메리카노", "콜드브루", "디카페인콜드브루", "아이스티"];

export interface Suggestion {
  drink: Drink;
  brand: Brand;
  // 지난 7일 동안 마신 횟수
  times: number;
}

// 카페마다 조금씩 다른 이름을 같은 종류로 묶는다. "아이스 카페 아메리카노"는 "아메리카노"
export const kindOf = (name: string) =>
  name.replaceAll(" ", "").replace(/^아이스(?!티)/, "").replace("카페아메리카노", "아메리카노");

// 많이 찾는 기본 음료일수록 작은 수
export const basicRank = (d: Drink) => (BASICS.indexOf(kindOf(d.name)) + BASICS.length + 1) % (BASICS.length + 1);

export type AllergyState = "clear" | "contains" | "mixed" | "unknown";

// 표시에 없으면 clear, 정보가 없으면 unknown. 먹어도 된다는 뜻은 아니다
export function allergyOf(drink: Drink, avoid: Allergen[]): { state: AllergyState; found: Allergen[] } {
  if (drink.allergens === null) return { state: "unknown", found: [] };
  const inside = avoid.filter((a) => drink.allergens!.includes(a));
  if (inside.length) return { state: "contains", found: inside };
  const mixed = avoid.filter((a) => drink.mayContain.includes(a));
  return mixed.length ? { state: "mixed", found: mixed } : { state: "clear", found: [] };
}

// 하루 목표에서 지금까지 마신 양을 뺀 만큼 안에 드는지. 공개하지 않은 수치가 있으면 권하지 않는다
export function fitsIn(drink: Drink, used: Fill, goal: Goal): boolean {
  if (drink.sugarG === null || drink.caffeineMg === null) return false;
  return (
    drink.sugarG <= Math.max(round1(goal.sugarG - used.sugarG), 0) &&
    drink.caffeineMg <= Math.max(round1(goal.caffeineMg - used.caffeineMg), 0)
  );
}

// 권할 음료 다섯 잔.
// 1. 온도가 맞고, 오늘 남은 카페인과 당류 안에 들고, 정한 크기를 넘지 않고, 피할 성분이 없는 음료만 남긴다
// 2. 지난 7일에 자주 마신 음료, 같은 종류의 음료, AI 답변에 많이 나온 카페 순서로 놓는다
//    기록이 하나도 없으면 아메리카노와 라떼 같은 기본 음료를 먼저 놓고, 어느 카페 것인지는 AI 답변 수로 정한다
export function suggest(
  { brands, drinks }: Catalog,
  { temp, used, goal, health, times, maxSizeMl }: { temp: Drink["temp"]; used: Fill; goal: Goal; health: Health | null; times: Map<string, number>; maxSizeMl: number | null },
): Suggestion[] {
  const avoid = health?.allergies ?? [];
  const kinds = new Map<string, number>();
  for (const d of drinks) kinds.set(kindOf(d.name), (kinds.get(kindOf(d.name)) ?? 0) + (times.get(d.id) ?? 0));
  const newcomer = !times.size;
  const lessSugar = health && (hasDiabetes(health.diabetes) || health.diabetes === "pre");
  const lessCaffeine = !!health?.conditions.length;

  const list = drinks
    .flatMap((drink) => {
      const brand = brands.find((b) => b.id === drink.brandId);
      const ok =
        drink.temp === temp &&
        (maxSizeMl === null || drink.sizeMl <= maxSizeMl) &&
        fitsIn(drink, used, goal) && (!avoid.length || allergyOf(drink, avoid).state === "clear");
      return brand && ok ? [{ drink, brand, times: times.get(drink.id) ?? 0 }] : [];
    })
    .sort(
      (a, b) =>
        b.times - a.times ||
        (lessSugar ? a.drink.sugarG! - b.drink.sugarG! : 0) ||
        (lessCaffeine ? a.drink.caffeineMg! - b.drink.caffeineMg! : 0) ||
        (kinds.get(kindOf(b.drink.name)) ?? 0) - (kinds.get(kindOf(a.drink.name)) ?? 0) ||
        (newcomer ? basicRank(a.drink) - basicRank(b.drink) : 0) ||
        b.brand.answers - a.brand.answers ||
        basicRank(a.drink) - basicRank(b.drink) ||
        a.drink.caffeineMg! - b.drink.caffeineMg!,
    );

  // 같은 종류나 같은 카페로만 채우지 않는다. 모자라면 남은 음료로 채운다
  const picked: Suggestion[] = [];
  for (const [sameKind, sameBrand] of [[1, 2], [2, 3], [COUNT, COUNT]]) {
    for (const s of list) {
      if (picked.length === COUNT) return picked;
      if (picked.includes(s)) continue;
      const kind = picked.filter((p) => kindOf(p.drink.name) === kindOf(s.drink.name)).length;
      const brand = picked.filter((p) => p.brand.id === s.brand.id).length;
      if (kind < sameKind && brand < sameBrand) picked.push(s);
    }
  }
  return picked;
}

// 처음 온 사람이 고르는 세 잔. 카페인이 많은 커피, 카페인이 적은 라떼, 당류가 많은 아이스티라서
// 무엇을 누르느냐에 따라 남은 양과 추천이 크게 달라진다
export function starterDrinks({ brands, drinks }: Catalog): Omit<Suggestion, "times">[] {
  const iced = drinks.flatMap((drink) => {
    const brand = brands.find((b) => b.id === drink.brandId);
    return brand && drink.temp === "ice" && drink.sugarG !== null && drink.caffeineMg !== null ? [{ drink, brand }] : [];
  });
  const of = (kind: string) => iced.filter((x) => kindOf(x.drink.name) === kind);
  return [
    of("아메리카노").sort((a, b) => b.brand.answers - a.brand.answers)[0],
    of("카페라떼").sort((a, b) => a.drink.caffeineMg! - b.drink.caffeineMg!)[0],
    of("아이스티").sort((a, b) => b.drink.sugarG! - a.drink.sugarG!)[0],
  ].filter((x) => x !== undefined);
}
