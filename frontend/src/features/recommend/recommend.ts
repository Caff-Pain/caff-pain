import { hasDiabetes } from "../profile/rules";
import type { Allergen, Profile, Temp } from "../profile/types";
import { amount, round1 } from "../catalog/format";
import type { Brand, Drink } from "../catalog/types";
import type { Check, Result } from "./types";

const STALE_DAYS = 14;

export interface Wish {
  temp: Temp;
  maxSizeMl: number | null;
}

export interface Remaining {
  sugarG: number | null;
  caffeineMg: number | null;
}

// 사용자가 있는 곳의 오늘 날짜 (YYYY-MM-DD)
export const today = () => new Date().toLocaleDateString("sv-SE");

// 확인한 지 14일이 지난 수치는 믿지 않는다
export function isStale(checkedAt: string, date: string): boolean {
  return (Date.parse(date) - Date.parse(checkedAt)) / 864e5 > STALE_DAYS;
}

// 하루 목표에서 아까 마신 음료를 뺀 양. 목표가 없으면 null
export function remainingAfter(profile: Profile, consumed: Drink[]): Remaining {
  const left = (goal: number | null, used: number) => (goal === null ? null : round1(goal - used));
  return {
    sugarG: left(profile.sugarGoalG, consumed.reduce((sum, d) => sum + (d.sugarG ?? 0), 0)),
    caffeineMg: left(profile.caffeineGoalMg, consumed.reduce((sum, d) => sum + (d.caffeineMg ?? 0), 0)),
  };
}

function limitCheck(label: string, used: number | null, unit: string, limit: number | null, stale: boolean): Check {
  const value = amount(used, unit);
  if (stale) return { label, status: "unknown", value: "다시 확인 필요" };
  if (used === null || limit === null) return { label, status: "unknown", value };
  return { label, status: used <= Math.max(limit, 0) ? "pass" : "fail", value };
}

function allergyCheck(drink: Drink, avoid: Allergen[], stale: boolean): Check {
  const label = "알레르기";
  if (!avoid.length) return { label, status: "pass", value: "피할 성분 없음" };
  if (drink.allergens === null) return { label, status: "unknown", value: "정보 없음" };
  const included = avoid.filter((a) => drink.allergens!.includes(a));
  if (included.length) return { label, status: "fail", value: `${included.join(", ")} 포함` };
  const mixed = avoid.filter((a) => drink.mayContain.includes(a));
  if (mixed.length) return { label, status: "fail", value: `${mixed.join(", ")} 섞일 수 있음` };
  if (stale) return { label, status: "unknown", value: "다시 확인 필요" };
  return { label, status: "pass", value: "표시에 없음" };
}

// 여섯 조건 판정. 확인할 수 없는 조건은 충족으로 세지 않는다
export function judge(
  drink: Drink,
  brand: Brand,
  profile: Profile,
  remaining: Remaining,
  wish: Wish,
  date: string,
): Result {
  const stale = isStale(drink.checkedAt, date);
  const checks: Check[] = [
    limitCheck("당류", drink.sugarG, "g", remaining.sugarG, stale),
    limitCheck("카페인", drink.caffeineMg, "mg", remaining.caffeineMg, stale),
    allergyCheck(drink, profile.health.allergies, stale),
    {
      label: "온도",
      status: wish.temp === "any" || wish.temp === drink.temp ? "pass" : "fail",
      value: drink.temp === "hot" ? "따뜻함" : "아이스",
    },
    {
      label: "크기",
      status: wish.maxSizeMl === null || drink.sizeMl <= wish.maxSizeMl ? "pass" : "fail",
      value: `${drink.sizeMl} mL`,
    },
    {
      label: "AI 추천",
      status: brand.aiMentions > 0 ? "pass" : "fail",
      value: brand.aiMentions > 0 ? "추천함" : "언급 없음",
    },
  ];
  return { brand, drink, checks, passed: checks.filter((c) => c.status === "pass").length };
}

// 바꾸기 전: AI가 많이 언급한 순서대로 브랜드의 첫 음료
export function byAiOrder(brands: Brand[], drinks: Drink[], check: (d: Drink, b: Brand) => Result): Result[] {
  return [...brands]
    .sort((a, b) => b.aiMentions - a.aiMentions)
    .flatMap((brand) => {
      const pick = drinks.find((d) => d.brandId === brand.id);
      return pick ? [check(pick, brand)] : [];
    });
}

// 바꾼 뒤: 나에게 맞는 순서대로 브랜드마다 한 잔
export function byFit(
  brands: Brand[],
  drinks: Drink[],
  profile: Profile,
  check: (d: Drink, b: Brand) => Result,
): { results: Result[]; excluded: Result[]; all: Result[] } {
  const all = drinks.flatMap((d) => {
    const brand = brands.find((b) => b.id === d.brandId);
    return brand ? [check(d, brand)] : [];
  });
  // 값이 없는 음료는 뒤로 보낸다
  const less = (a: number | null, b: number | null) => (a ?? 1e9) - (b ?? 1e9);
  // 피할 성분이 있거나 확인할 수 없는 음료는 추천하지 않는다
  const allergyOk = (r: Result) => r.checks[2].status === "pass";
  const sugarFirst = hasDiabetes(profile.health.diabetes) || profile.health.diabetes === "pre";
  const caffeineFirst = profile.health.conditions.length > 0;

  const order = (a: Result, b: Result) =>
    b.passed - a.passed ||
    (sugarFirst ? less(a.drink.sugarG, b.drink.sugarG) : 0) ||
    (caffeineFirst ? less(a.drink.caffeineMg, b.drink.caffeineMg) : 0) ||
    b.brand.aiMentions - a.brand.aiMentions ||
    less(a.drink.sugarG, b.drink.sugarG);

  const best = new Map<string, Result>();
  for (const r of all.filter(allergyOk).sort(order)) {
    if (!best.has(r.brand.id)) best.set(r.brand.id, r);
  }
  return { results: [...best.values()], excluded: all.filter((r) => !allergyOk(r)), all };
}
