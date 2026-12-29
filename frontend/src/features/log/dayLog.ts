import { useCallback, useEffect, useState } from "react";

// 날짜마다 마신 음료와 시각. 서버로 보내지 않고 이 브라우저에만 둔다
const KEY = "caffpain.days";
export const KEEP_DAYS = 7;

export interface Entry {
  id: string;
  // "10:47". 시각을 남기지 않던 때의 기록은 null
  at: string | null;
}

type Days = Record<string, Entry[]>;

export interface DayLog {
  // YYYY-MM-DD
  date: string;
  entries: Entry[];
}

// 사용자가 있는 곳의 오늘 날짜 (YYYY-MM-DD)
export const today = () => new Date().toLocaleDateString("sv-SE");
const now = () => new Date().toLocaleTimeString("sv-SE").slice(0, 5);

// 예전에는 음료 이름표만 적었다
function toEntry(saved: unknown): Entry[] {
  if (typeof saved === "string") return [{ id: saved, at: null }];
  const { id, at } = (saved ?? {}) as Partial<Entry>;
  return typeof id === "string" ? [{ id, at: typeof at === "string" ? at : null }] : [];
}

function read(): Days {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!saved || typeof saved !== "object") return {};
    return Object.fromEntries(Object.entries(saved).map(([date, list]) => [date, Array.isArray(list) ? list.flatMap(toEntry) : []]));
  } catch {
    return {};
  }
}

// 오래된 날부터 오늘까지 7일
export function lastDates(): string[] {
  const end = Date.parse(today());
  return Array.from({ length: KEEP_DAYS }, (_, i) => new Date(end - (KEEP_DAYS - 1 - i) * 864e5).toISOString().slice(0, 10));
}

export const readDays = (): DayLog[] => {
  const saved = read();
  return lastDates().map((date) => ({ date, entries: saved[date] ?? [] }));
};

// 하루의 기록을 바꾸고, 7일이 지난 날은 지운다
function writeDay(date: string, entries: Entry[]) {
  const days: Days = Object.fromEntries(readDays().map((d) => [d.date, d.date === date ? entries : d.entries]));
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(days).filter(([, list]) => list.length))));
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

// 지금 마신 것으로 적는다
export const addDrink = (id: string) => writeDay(today(), [...(read()[today()] ?? []), { id, at: now() }]);

// 미리 만든 HTML과 같게 빈 기록으로 그린 다음에, 저장해 둔 기록을 읽는다
export function useLog() {
  const [days, setDays] = useState<DayLog[]>([]);
  useEffect(() => setDays(readDays()), []);
  const change = useCallback((date: string, entries: Entry[]) => {
    writeDay(date, entries);
    setDays((old) => old.map((d) => (d.date === date ? { date, entries } : d)));
  }, []);
  const of = (date: string) => days.find((d) => d.date === date)?.entries ?? [];
  return {
    days,
    of,
    add: (id: string) => change(today(), [...of(today()), { id, at: now() }]),
    replace: (date: string, index: number, id: string) =>
      change(date, of(date).map((e, i) => (i === index ? { ...e, id } : e))),
    remove: (date: string, index: number) => change(date, of(date).filter((_, i) => i !== index)),
  };
}

// 지난 7일 동안 음료마다 몇 번 마셨는지
export function countDrinks(days: DayLog[]): Map<string, number> {
  const times = new Map<string, number>();
  for (const { id } of days.flatMap((d) => d.entries)) times.set(id, (times.get(id) ?? 0) + 1);
  return times;
}
