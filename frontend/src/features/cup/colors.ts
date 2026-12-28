import type { Fill } from "./fill";

// 컵의 왼쪽은 카페인, 오른쪽은 당류. 지난 7일 그래프와 같은 색을 쓴다
export const SIDES = [
  // colors: 아까 마신 만큼, 한 잔 더 부은 만큼
  { id: "caffeine", name: "카페인", unit: "mg", colors: ["#6b4636", "#8c6250"] },
  { id: "sugar", name: "당류", unit: "g", colors: ["#ff7a45", "#ffab85"] },
] as const satisfies readonly { id: keyof Fill["ratios"]; name: string; unit: string; colors: readonly [string, string] }[];

const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

// 이 색 위에서 읽히는 글자색
export function inkOn(hex: string): string {
  const [r, g, b] = channels(hex);
  return r * 0.299 + g * 0.587 + b * 0.114 > 110 ? "#24130e" : "#fff";
}
