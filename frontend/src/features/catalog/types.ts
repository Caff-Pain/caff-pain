import type { Allergen } from "../profile/types";

export interface Brand {
  id: string;
  name: string;
  // 최근 4주 답변에서 이 브랜드를 언급한 AI 수
  aiMentions: number;
  // AI마다 최근 4주 답변에서 언급한 횟수
  mentions: Record<string, number>;
  // 이 브랜드가 나온 최근 4주 AI 답변 수
  answers: number;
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

// GenRank가 질문하는 AI
export interface Ai {
  id: string;
  name: string;
}

// 한 AI의 답변 수와, 낱말이 나온 답변 수
export interface AiAnswers extends Ai {
  answers: number;
  caffeine: number;
  caffeineAmount: number;
  sugar: number;
  allergy: number;
}

// 카페인 양을 숫자로 알려 준 답변 수
export interface AmountCount {
  questions: { text: string; url: string }[];
  answers: number;
  amounts: number;
}

// 질문 하나에 AI마다 낸 답변 원문
export interface AnswerSet {
  slug: string;
  week: string;
  question: { text: string; url: string };
  answers: (Ai & { text: string })[];
}

export interface AnswerCheck {
  week: string;
  questions: { text: string; url: string }[];
  ais: AiAnswers[];
  // 커피와 에너지 음료를 물은 답변의 비교. 받지 못했으면 없다
  compare?: { coffee: AmountCount; energy: AmountCount } | null;
  // 첫 화면에서 카페인을 적어 보여 줄 답변
  sample?: AnswerSet | null;
}

export interface Catalog {
  fromWeek: string;
  toWeek: string;
  aiTotal: number;
  ais: Ai[];
  brands: Brand[];
  drinks: Drink[];
  // 이번 주 답변을 받지 못했으면 null
  answers: AnswerCheck | null;
}
