// 식약처 알레르기 유발 식품 표시 대상
export const ALLERGENS = [
  "우유", "대두", "밀", "땅콩", "호두", "잣", "알류", "복숭아",
  "메밀", "토마토", "아황산류", "새우", "게", "오징어", "고등어", "조개류",
  "굴", "전복", "홍합", "쇠고기", "돼지고기", "닭고기",
] as const;
export type Allergen = (typeof ALLERGENS)[number];

// 음료와 관련이 커서 먼저 보여 주는 성분
export const COMMON_ALLERGENS = ALLERGENS.slice(0, 8);
export const OTHER_ALLERGENS = ALLERGENS.slice(8);

export const DIABETES = [
  { value: "none", label: "없음" },
  { value: "pre", label: "당뇨병 전단계" },
  { value: "type1", label: "1형 당뇨병" },
  { value: "type2", label: "2형 당뇨병" },
  { value: "gestational", label: "임신성 당뇨병" },
  { value: "no_answer", label: "답하지 않음" },
] as const;
export type Diabetes = (typeof DIABETES)[number]["value"];

export const PREGNANCY = [
  { value: "none", label: "해당 없음" },
  { value: "pregnant", label: "임신 중" },
  { value: "nursing", label: "수유 중" },
  { value: "no_answer", label: "답하지 않음" },
] as const;
export type Pregnancy = (typeof PREGNANCY)[number]["value"];

// 카페인을 줄이라는 안내를 받은 질환. 추천에서 카페인이 적은 음료를 먼저 놓는다
export const CAFFEINE_CONDITIONS = ["고혈압", "부정맥", "위식도 역류 질환", "불면증", "불안 장애"] as const;
export type CaffeineCondition = (typeof CAFFEINE_CONDITIONS)[number];

export interface Health {
  diabetes: Diabetes;
  conditions: CaffeineCondition[];
  pregnancy: Pregnancy;
  allergies: Allergen[];
}

export type Temp = "any" | "hot" | "ice";

export interface Profile {
  birthYear: number;
  weightKg: number | null;
  healthConsent: boolean;
  health: Health;
  sugarGoalG: number | null;
  caffeineGoalMg: number | null;
  temp: Temp;
  maxSizeMl: number | null;
}

export interface Account {
  nickname: string;
  guest: boolean;
  profile: Profile;
}

export const EMPTY_HEALTH: Health = {
  diabetes: "no_answer",
  conditions: [],
  pregnancy: "no_answer",
  allergies: [],
};
