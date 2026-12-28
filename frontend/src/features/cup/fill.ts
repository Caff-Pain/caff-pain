import { type Goal, isKnown, stateAfter } from "../after/after";
import { round1 } from "../catalog/format";
import type { Catalog, Drink } from "../catalog/types";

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

export interface Pour {
  label: string;
  drink: Drink;
}

// 다음에 부어 볼 음료: 같은 걸로 한 잔 더, AI가 많이 말한 카페, 아직 들어가는 음료
export function nextPours({ brands, drinks }: Catalog, had: Drink[], goal: Goal): Pour[] {
  const used = fill(had, goal);
  // 지금까지 마신 것을 한 잔으로 보고 다음 잔이 들어가는지 본다
  const sum = had.length ? { ...had[0], sugarG: used.sugarG, caffeineMg: used.caffeineMg } : null;
  const ranked = [...brands]
    .sort((a, b) => b.aiMentions - a.aiMentions)
    .flatMap((b) => drinks.filter((d) => d.brandId === b.id && isKnown(d)));
  const last = had.at(-1);
  const pours: Pour[] = [];
  const add = (label: string, drink?: Drink) => {
    if (drink && !pours.some((p) => p.drink.id === drink.id)) pours.push({ label, drink });
  };
  add("같은 걸로 한 잔 더", last && isKnown(last) ? last : undefined);
  const popular = ranked.find((d) => d.brandId !== last?.brandId && stateAfter(sum, d, goal) === "erased");
  add(`AI ${brands.find((b) => b.id === popular?.brandId)?.aiMentions}곳이 말한 카페`, popular);
  const fits = ranked.filter((d) => stateAfter(sum, d, goal) === "left");
  add("아직 들어가는 음료", fits.find((d) => fill([d], goal).ratio > 0) ?? fits[0]);
  return pours;
}
