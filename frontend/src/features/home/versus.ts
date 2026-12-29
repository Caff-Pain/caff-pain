import type { Brand, Catalog, Drink } from "../catalog/types";
import { kindOf } from "./suggest";

export interface AiPick {
  brand: Brand;
  drink: Drink;
  // 이 AI의 최근 4주 답변에 나온 횟수
  said: number;
  // 똑같이 많이 말한 다른 카페가 있는지
  tied: boolean;
}

// 고른 AI가 가장 많이 말한 카페의 카페라떼.
// AI는 카페 이름은 말해도 음료의 카페인은 말하지 않아서, 다섯 카페에 모두 있는 라떼로 견준다
export function pickOfAi({ brands, drinks }: Catalog, aiId: string, temp: Drink["temp"]): AiPick | null {
  const cafes = brands
    .flatMap((brand) => {
      const drink = drinks.find((d) => d.brandId === brand.id && d.temp === temp && kindOf(d.name) === "카페라떼" && d.caffeineMg !== null && d.sugarG !== null);
      return drink ? [{ brand, drink, said: brand.mentions[aiId] ?? 0 }] : [];
    })
    .sort((a, b) => b.said - a.said || b.brand.answers - a.brand.answers);
  const top = cafes[0];
  return top?.said ? { ...top, tied: cafes.filter((c) => c.said === top.said).length > 1 } : null;
}
