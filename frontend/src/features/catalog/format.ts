import type { Catalog } from "./types";

export const round1 = (n: number) => Math.round(n * 10) / 10;

// 공개하지 않은 값은 0으로 쓰지 않는다
export const amount = (value: number | null, unit: string) => (value === null ? "정보 없음" : `${round1(value)} ${unit}`);

export const weeks = ({ fromWeek, toWeek }: Pick<Catalog, "fromWeek" | "toWeek">) =>
  `${fromWeek.replaceAll("-", ".")}~${toWeek.replaceAll("-", ".")}`;
