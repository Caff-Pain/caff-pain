import type { Brand, Drink } from "../catalog/types";

export type CheckStatus = "pass" | "fail" | "unknown";

export interface Check {
  label: string;
  status: CheckStatus;
  value: string;
}

export interface Result {
  brand: Brand;
  drink: Drink;
  checks: Check[];
  passed: number;
  // 공식 메뉴를 확인한 지 14일이 넘었으면 며칠 지났는지. 아니면 null
  daysOld: number | null;
}
