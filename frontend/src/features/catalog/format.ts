import type { Catalog } from "./types";

export const round1 = (n: number) => Math.round(n * 10) / 10;

// 공개하지 않은 값은 0으로 쓰지 않는다
export const amount = (value: number | null, unit: string) => (value === null ? "정보 없음" : `${round1(value)} ${unit}`);

export const weeks = ({ fromWeek, toWeek }: Pick<Catalog, "fromWeek" | "toWeek">) =>
  `${fromWeek.replaceAll("-", ".")}~${toWeek.replaceAll("-", ".")}`;

// 좁은 칸에서 낱말 중간이 아니라 읽기 좋은 곳에서 줄을 바꾸게 한다
export const shortName = (name: string) => name.replace(/(플레이스|MGC커피)$/, "\u200b$1");

export const mapUrl = (brand: string) => `https://map.kakao.com/link/search/${encodeURIComponent(brand)}`;
