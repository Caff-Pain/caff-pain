import type { AiAnswers, AnswerCheck } from "../catalog/types";

type Key = "caffeine" | "caffeineAmount" | "sugar" | "allergy";

// AI 답변에서 찾는 것
export const WORDS: { key: Key; label: string; short: string }[] = [
  { key: "caffeine", label: "카페인이라는 말", short: "카페인" },
  { key: "caffeineAmount", label: "카페인 양(mg)", short: "카페인 양" },
  { key: "sugar", label: "당류", short: "당류" },
  { key: "allergy", label: "알레르기", short: "알레르기" },
];

const sum = (ais: AiAnswers[], key: Key | "answers") => ais.reduce((n, ai) => n + ai[key], 0);

export const totalAnswers = ({ ais }: AnswerCheck) => sum(ais, "answers");
export const found = ({ ais }: AnswerCheck, key: Key) => sum(ais, key);

// 자료가 바뀌면 제목도 바뀐다
export function headline(check: AnswerCheck): string {
  const total = totalAnswers(check);
  const never = WORDS.filter((w) => found(check, w.key) === 0).map((w) => w.short);
  return never.length
    ? `AI 답변 ${total}개에 ${never.join(", ")} 이야기는 한 번도 없었어요`
    : `AI 답변 ${total}개 중 당류를 말한 답변은 ${found(check, "sugar")}개예요`;
}
