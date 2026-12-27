import { round1 } from "../catalog/format";
import type { Catalog, Drink } from "../catalog/types";

export interface Goal {
  sugarG: number;
  caffeineMg: number;
}

// 비교에 쓰는 예시 하루 목표
export const DAY_GOAL: Goal = { sugarG: 50, caffeineMg: 200 };

// left: 아직 마실 수 있음, erased: 남은 양을 넘음, unknown: 카페가 수치를 공개하지 않음
export type State = "left" | "erased" | "unknown";

export const isKnown = (d: Drink) => d.sugarG !== null && d.caffeineMg !== null;

// 첫 잔을 마신 뒤 이 음료가 하루 목표 안에 들어오는지. 첫 잔이 없으면 목표 전체와 견준다
export function stateAfter(first: Drink | null, drink: Drink, goal: Goal): State {
  if (drink.sugarG === null || drink.caffeineMg === null) return "unknown";
  const sugar = round1(goal.sugarG - (first?.sugarG ?? 0));
  const caffeine = round1(goal.caffeineMg - (first?.caffeineMg ?? 0));
  return drink.sugarG <= Math.max(sugar, 0) && drink.caffeineMg <= Math.max(caffeine, 0) ? "left" : "erased";
}

export function countLeft(first: Drink | null, drinks: Drink[], goal: Goal): number {
  return drinks.filter((d) => stateAfter(first, d, goal) === "left").length;
}

// 모든 카페에 있는 따뜻한 카페라떼
export function lattes({ brands, drinks }: Catalog) {
  return brands.flatMap((brand) => {
    const drink = drinks.find(
      (d) => d.brandId === brand.id && d.temp === "hot" && d.name.replaceAll(" ", "") === "카페라떼" && isKnown(d),
    );
    return drink ? [{ brand, drink }] : [];
  });
}
