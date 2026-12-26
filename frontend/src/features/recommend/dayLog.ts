import { useState } from "react";
import { today } from "./recommend";

const KEY = "caffpain.day";

// 오늘 마신 음료. 날짜가 바뀌면 비운다
export function readDay(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { date: string; ids: string[] } | null;
    return saved?.date === today() ? saved.ids : [];
  } catch {
    return [];
  }
}

export function writeDay(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ date: today(), ids }));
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
