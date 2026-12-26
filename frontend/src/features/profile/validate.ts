import { isAllowedBirthYear } from "./rules";
import type { Profile } from "./types";

const inRange = (value: number | null, min: number, max: number) =>
  value === null || (Number.isInteger(value) && value >= min && value <= max);

// 저장하기 전 확인. 문제가 없으면 null
export function basicError(nickname: string, birthYear: number | null, weightKg: number | null): string | null {
  if (!nickname.trim()) return "부를 이름을 입력해 주세요.";
  if (birthYear === null) return "태어난 해를 입력해 주세요.";
  if (!isAllowedBirthYear(birthYear)) return "만 14세 이상만 가입할 수 있어요. 태어난 해를 확인해 주세요.";
  if (!inRange(weightKg, 20, 250)) return "체중은 20에서 250 사이의 정수로 입력해 주세요.";
  return null;
}

export function goalError(p: Pick<Profile, "sugarGoalG" | "caffeineGoalMg">): string | null {
  if (!inRange(p.sugarGoalG, 0, 200)) return "당류 목표는 0에서 200 사이의 정수로 입력해 주세요.";
  if (!inRange(p.caffeineGoalMg, 0, 400)) return "카페인 목표는 0에서 400 사이의 정수로 입력해 주세요.";
  return null;
}
