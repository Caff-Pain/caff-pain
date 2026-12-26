import type { Allergen } from "../profile/types";

export interface Brand {
  id: string;
  name: string;
  // 최근 4주 답변에서 이 브랜드를 언급한 AI 수
  aiMentions: number;
  // GenRank.com의 브랜드 페이지
  url: string | null;
}

export interface Drink {
  id: string;
  brandId: string;
  name: string;
  sizeMl: number;
  temp: "hot" | "ice";
  // 브랜드가 공개하지 않은 값은 null
  sugarG: number | null;
  caffeineMg: number | null;
  // 빈 목록은 "표시에 없음", null은 "정보 없음"
  allergens: Allergen[] | null;
  mayContain: Allergen[];
  checkedAt: string;
  // 브랜드의 공식 메뉴 페이지
  url: string;
}

export interface Catalog {
  fromWeek: string;
  toWeek: string;
  aiTotal: number;
  brands: Brand[];
  drinks: Drink[];
}
