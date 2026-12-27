import { drinkColor } from "../../components/ui/DrinkIcon";
import type { Drink } from "../catalog/types";

const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

// 아까 마신 것과 다음 잔의 색. 같은 색이면 아래층을 조금 어둡게 해서 구분한다
export function layerColors(had: Drink | null, next: Drink | null): [string, string] {
  const under = drinkColor(had?.name ?? "");
  const over = next ? drinkColor(next.name) : under;
  if (!next || under !== over) return [under, over];
  const darker = channels(under).map((c) => Math.round(c * 0.84).toString(16).padStart(2, "0"));
  return [`#${darker.join("")}`, over];
}

// 이 색 위에서 읽히는 글자색
export function inkOn(hex: string): string {
  const [r, g, b] = channels(hex);
  return r * 0.299 + g * 0.587 + b * 0.114 > 110 ? "#24130e" : "#fff";
}
