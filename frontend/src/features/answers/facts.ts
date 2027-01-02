import type { AnswerSet, Brand, Catalog, Drink } from "../catalog/types";
import { marksOf, readAnswer } from "../redpen/read";

// 식품의약품안전처가 정한 성인의 카페인 최대 일일섭취권고량
export const ADULT_LIMIT_MG = 400;
export const ADULT_LIMIT_URL = "https://mfds.go.kr/brd/m_227/view.do?seq=27563";

export interface Named {
  brand: Brand;
  drink: Drink;
  // 이 음료를 말한 AI
  ais: string[];
}

// AI가 답변에서 이름을 말한 음료. 카페인이 많은 순서
export function namedDrinks(set: AnswerSet, catalog: Catalog): Named[] {
  const named = new Map<string, Named>();
  for (const answer of set.answers) {
    for (const { kind, brand, drink } of marksOf(readAnswer(answer.text, catalog))) {
      if (kind !== "drink") continue;
      const row = named.get(drink.id) ?? { brand, drink, ais: [] };
      row.ais.push(answer.name);
      named.set(drink.id, row);
    }
  }
  return [...named.values()].sort((a, b) => b.drink.caffeineMg! - a.drink.caffeineMg!);
}

// 같은 음료를 두 잔 마시면 성인 하루 권고량을 넘는지
export const twoIsOver = ({ drink }: Named) => drink.caffeineMg! * 2 > ADULT_LIMIT_MG;
