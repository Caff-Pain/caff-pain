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
}
