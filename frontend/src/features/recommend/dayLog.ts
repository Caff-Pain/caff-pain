import { useState } from "react";
import { today } from "./recommend";

// 날짜마다 마신 음료. 서버로 보내지 않고 이 브라우저에만 둔다
const KEY = "caffpain.days";
export const KEEP_DAYS = 7;

type Days = Record<string, string[]>;

export interface DayLog {
  // YYYY-MM-DD
  date: string;
  ids: string[];
}

function lastDates(): string[] {
  const end = Date.parse(today());
  return Array.from({ length: KEEP_DAYS }, (_, i) => new Date(end - (KEEP_DAYS - 1 - i) * 864e5).toISOString().slice(0, 10));
}

function read(): Days {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return saved && typeof saved === "object" ? (saved as Days) : {};
  } catch {
    return {};
  }
}

// 오래된 날부터 오늘까지 7일
export function readDays(): DayLog[] {
  const saved = read();
  return lastDates().map((date) => ({ date, ids: Array.isArray(saved[date]) ? saved[date] : [] }));
}

export const readDay = () => read()[today()] ?? [];

// 오늘 기록을 바꾸고, 7일이 지난 날은 지운다
export function writeDay(ids: string[]) {
  const kept = readDays().filter((d) => d.ids.length && d.date !== today());
  const next: Days = Object.fromEntries(kept.map((d) => [d.date, d.ids]));
  if (ids.length) next[today()] = ids;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장할 수 없으면 이 화면에서만 쓴다
  }
}

export function clearDay() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 저장된 것도 없다
  }
}

// 지난 7일 동안 많이 마신 음료부터
export function recentDrinks(count: number): string[] {
  const times = new Map<string, number>();
  for (const id of readDays().reverse().flatMap((d) => d.ids)) times.set(id, (times.get(id) ?? 0) + 1);
  return [...times].sort((a, b) => b[1] - a[1]).slice(0, count).map(([id]) => id);
}

export function useDay(): [string[], (ids: string[]) => void] {
  const [ids, setIds] = useState(readDay);
  return [
    ids,
    (next) => {
      writeDay(next);
      setIds(next);
    },
  ];
}
