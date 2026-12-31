import type { AiAnswers, AnswerCheck, AnswerSet, Catalog } from "../catalog/types";
import { marksOf, readAnswer, saidAmounts } from "../redpen/read";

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

// 에너지 음료 답변이 카페인 양을 두 배 넘게 자주 알려 줄 때만 사실로 보여 준다
export function gapOf({ compare }: AnswerCheck) {
  if (!compare?.coffee.answers || !compare.energy.answers) return null;
  const { coffee, energy } = compare;
  return energy.amounts / energy.answers > (2 * coffee.amounts) / coffee.answers ? compare : null;
}

// 자료가 바뀌면 제목도 바뀐다
export function headline(check: AnswerCheck): string {
  const gap = gapOf(check);
  if (gap) return `커피를 물은 AI 답변 ${gap.coffee.answers}개 중 카페인 양을 알려 준 답변은 ${gap.coffee.amounts}개예요`;
  const total = totalAnswers(check);
  const never = WORDS.filter((w) => found(check, w.key) === 0).map((w) => w.short);
  return never.length
    ? `AI 답변 ${total}개에 ${never.join(", ")} 이야기는 한 번도 없었어요`
    : `AI 답변 ${total}개 중 당류를 말한 답변은 ${found(check, "sugar")}개예요`;
}

// 이 질문의 답변들에 나온 카페와 음료 자리의 수
export const countMarks = (set: AnswerSet, catalog: Catalog) => set.answers.reduce((n, a) => n + marksOf(readAnswer(a.text, catalog)).length, 0);

// 질문 페이지의 한 줄 결과
export function questionTitle(set: AnswerSet, catalog: Catalog): string {
  const told = set.answers.filter((a) => saidAmounts(a.text)).length;
  return `AI ${set.answers.length}곳의 답변 중 카페인 양을 알려 준 답변은 ${told}개. 빠진 자리 ${countMarks(set, catalog)}곳에 카페 공식 수치를 적었어요.`;
}
