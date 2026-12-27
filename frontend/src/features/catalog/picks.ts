import type { Drink } from "./types";

export interface Pick {
  id: string;
  title: string;
  // 좁은 표에 쓰는 짧은 이름
  short: string;
  lead: string;
  match: (d: Drink) => boolean;
}

// 상황마다 따로 열리는 음료 목록
export const PICKS: Pick[] = [
  {
    id: "no-milk",
    title: "우유가 표시되지 않은 음료",
    short: "우유 표시 없음",
    lead: "우유가 들어 있거나, 같은 시설에서 섞일 수 있다고 적힌 음료를 뺐어요.",
    match: (d) => d.allergens !== null && !d.allergens.includes("우유") && !d.mayContain.includes("우유"),
  },
  {
    id: "low-caffeine",
    title: "카페인 10 mg 이하 음료",
    short: "카페인 10 mg 이하",
    lead: "저녁에 마실 음료를 찾을 때 보세요. 카페인을 공개하지 않은 음료는 뺐어요.",
    match: (d) => d.caffeineMg !== null && d.caffeineMg <= 10,
  },
  {
    id: "low-sugar",
    title: "당류 5 g 이하 음료",
    short: "당류 5 g 이하",
    lead: "당류를 이미 많이 먹은 날에 보세요. 당류를 공개하지 않은 음료는 뺐어요.",
    match: (d) => d.sugarG !== null && d.sugarG <= 5,
  },
];
