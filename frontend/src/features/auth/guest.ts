import type { Account } from "../profile/types";

// 로그인하지 않고 둘러볼 때 쓰는 체험 프로필
export const GUEST: Account = {
  nickname: "체험 사용자",
  guest: true,
  profile: {
    birthYear: 2000,
    weightKg: null,
    healthConsent: true,
    health: { diabetes: "no_answer", conditions: [], pregnancy: "no_answer", allergies: ["우유"] },
    sugarGoalG: 50,
    caffeineGoalMg: 200,
    temp: "ice",
    maxSizeMl: null,
  },
};

// 새로고침해도 체험이 이어지게 이 탭에만 표시해 둔다. 바꾼 프로필은 저장하지 않는다
const KEY = "caffpain.guest";

export function isGuest(): boolean {
  try {
    return sessionStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

export function rememberGuest() {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // 새로고침하면 체험이 끝난다
  }
}

export function endGuest() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // 저장된 것도 없다
  }
}
