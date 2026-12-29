import { DAY_GOAL, type Goal, isKnown } from "../after/after";
import { round1 } from "../catalog/format";
import type { Drink } from "../catalog/types";
import type { Profile } from "../profile/types";

export interface Fill {
  // 하루 목표를 1로 본 양
  ratios: { caffeine: number; sugar: number };
  // 둘 중 더 많이 찬 쪽
  ratio: number;
  sugarG: number;
  caffeineMg: number;
  // 하루 목표를 넘은 양. "카페인 36 mg"
  over: string[];
  // 카페가 공개하지 않아 세지 못한 수치가 있는지
  partial: boolean;
}

// 내 하루 목표. 정하지 않았으면 예시 목표를 쓴다
export const goalOf = (profile?: Profile): Goal => ({
  sugarG: profile?.sugarGoalG || DAY_GOAL.sugarG,
  caffeineMg: profile?.caffeineGoalMg || DAY_GOAL.caffeineMg,
});

// 마신 음료를 모두 부었을 때 컵이 얼마나 차는지
export function fill(drinks: Drink[], goal: Goal): Fill {
  const sugarG = round1(drinks.reduce((sum, d) => sum + (d.sugarG ?? 0), 0));
  const caffeineMg = round1(drinks.reduce((sum, d) => sum + (d.caffeineMg ?? 0), 0));
  const sugar = sugarG / goal.sugarG;
  const caffeine = caffeineMg / goal.caffeineMg;
  const over: string[] = [];
  if (caffeine > 1) over.push(`카페인 ${round1(caffeineMg - goal.caffeineMg)} mg`);
  if (sugar > 1) over.push(`당류 ${round1(sugarG - goal.sugarG)} g`);
  return {
    ratios: { caffeine, sugar },
    ratio: Math.max(sugar, caffeine),
    sugarG,
    caffeineMg,
    over,
    partial: drinks.some((d) => !isKnown(d)),
  };
}
