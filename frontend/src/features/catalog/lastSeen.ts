import { useEffect, useState } from "react";
import type { Catalog } from "./types";

// 지난번에 본 AI 언급 수. 새 측정이 나왔을 때 무엇이 달라졌는지 알려 주려고 둔다
const KEY = "caffpain.seen";

interface Seen {
  toWeek: string;
  mentions: Record<string, number>;
}

export interface Change {
  name: string;
  from: number;
  to: number;
}

function read(): Seen | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as Seen | null;
  } catch {
    return null;
  }
}

export function clearSeen() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 저장된 것도 없다
  }
}

// 처음 왔거나 새 측정이 없으면 null
export function useChanges({ toWeek, brands }: Catalog): Change[] | null {
  const [seen] = useState(read);
  useEffect(() => {
    if (seen && seen.toWeek >= toWeek) return;
    try {
      const mentions = Object.fromEntries(brands.map((b) => [b.id, b.aiMentions]));
      localStorage.setItem(KEY, JSON.stringify({ toWeek, mentions }));
    } catch {
      // 다음에도 처음 온 것으로 본다
    }
  }, [brands, seen, toWeek]);

  if (!seen || seen.toWeek >= toWeek) return null;
  return brands.flatMap((b) => {
    const from = seen.mentions[b.id];
    return from === undefined || from === b.aiMentions ? [] : [{ name: b.name, from, to: b.aiMentions }];
  });
}
