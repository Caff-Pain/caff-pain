import type { Ai } from "../catalog/types";

// GenRank는 모델 이름으로 내려주므로, 사람들이 쓰는 서비스 이름으로 바꾼다. 모델이 바뀌어도 앞부분은 같다
const NAMES: [prefix: string, name: string][] = [
  ["openai/", "ChatGPT"],
  ["anthropic/", "Claude"],
  ["google/", "Gemini"],
  ["serpapi/google-ai-overview", "구글 AI 개요"],
  ["serpapi/naver-ai-overview", "네이버 AI 브리핑"],
  ["serpapi/naver-ai-mode", "네이버 AI탭"],
];

export const aiName = ({ id, name }: Ai) => NAMES.find(([prefix]) => id.startsWith(prefix))?.[1] ?? name;
