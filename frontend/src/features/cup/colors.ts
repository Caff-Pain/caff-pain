// 컵 속의 두 가지. 지난 7일 그래프와 같은 색을 쓴다. line은 겹쳐도 보이게 긋는 물결 선의 색
export const LIQUIDS = [
  { id: "caffeine", name: "카페인", unit: "mg", color: "#6b4636", line: "#3d2015" },
  { id: "sugar", name: "당류", unit: "g", color: "#ff7a45", line: "#d9420b" },
] as const;

export type LiquidId = (typeof LIQUIDS)[number]["id"];
