import { DIABETES, type Diabetes, type Health, PREGNANCY, type Profile } from "./types";

// 연도만으로는 생일이 지났는지 몰라 만 14세가 확실한 경우만 받는다. 백엔드와 같은 규칙
export function isAllowedBirthYear(year: number, now = new Date()): boolean {
  const gap = now.getFullYear() - year;
  return Number.isInteger(year) && gap >= 15 && gap <= 120;
}

export function isMinor(birthYear: number, now = new Date()): boolean {
  return now.getFullYear() - birthYear < 20;
}

export function hasDiabetes(d: Diabetes): boolean {
  return d === "type1" || d === "type2" || d === "gestational";
}

// 식약처 최대 일일섭취권고량. 정할 수 없으면 null
export function caffeineReference(p: Pick<Profile, "birthYear" | "weightKg" | "health">): number | null {
  if (isMinor(p.birthYear)) return p.weightKg ? Math.round(p.weightKg * 2.5) : null;
  return p.health.pregnancy === "pregnant" ? 300 : 400;
}

// 목표의 시작값. 당뇨병이 있으면 당류 목표를 앱이 정하지 않는다
export function defaultSugarGoal(d: Diabetes): number | null {
  return hasDiabetes(d) ? null : 50;
}

// 저장된 건강 정보를 한 줄씩 요약
export function healthSummary(h: Health): string[] {
  const lines: string[] = [];
  if (h.diabetes !== "none" && h.diabetes !== "no_answer") {
    lines.push(DIABETES.find((d) => d.value === h.diabetes)!.label);
  }
  if (h.pregnancy === "pregnant" || h.pregnancy === "nursing") {
    lines.push(PREGNANCY.find((p) => p.value === h.pregnancy)!.label);
  }
  lines.push(...h.conditions);
  if (h.allergies.length) lines.push(`${h.allergies.join(", ")} 알레르기`);
  return lines;
}
