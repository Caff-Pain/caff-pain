import { Link } from "react-router";
import type { AnswerCheck } from "../catalog/types";
import { found, totalAnswers, WORDS } from "./words";

// 답변 하나가 칸 하나. 낱말이 나온 답변만 칠한다
export function AnswerDots({ check }: { check: AnswerCheck }) {
  const total = totalAnswers(check);
  return (
    <ul className="border-t border-espresso">
      {WORDS.map((w) => {
        const count = found(check, w.key);
        return (
          <li key={w.key} className="grid gap-x-6 gap-y-2 border-b border-line py-4 sm:grid-cols-[10rem_1fr_auto] sm:items-center">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-bold">{w.label}</span>
              <span className="tabular-nums sm:hidden">
                <strong className={`text-2xl ${count ? "" : "text-rust"}`}>{count}</strong>/{total}
              </span>
            </div>
            <span className="grid grid-cols-12 gap-1 sm:grid-cols-[repeat(24,minmax(0,1fr))]" aria-hidden="true">
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={`h-5 ${i < count ? "bg-tangerine" : "border border-mocha/40"}`} />
              ))}
            </span>
            <span className="hidden tabular-nums sm:block">
              <strong className={`text-3xl ${count ? "" : "text-rust"}`}>{count}</strong>/{total}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// 무엇을 어떻게 세었는지. 숫자 옆에 늘 함께 둔다
export function AnswerNote({ check }: { check: AnswerCheck }) {
  const total = totalAnswers(check);
  return (
    <div className="text-sm text-mocha">
      <p>
        GenRank.com이 {check.week.replaceAll("-", ".")} 주에 카페의 커피를 물은 질문 {check.questions.length}개의 AI 답변 {total}개에서 낱말이
        나오는지 세었어요. 카페인 양은 숫자와 mg을 함께 적었을 때만 세요. 질문을 누르면 GenRank.com에서 답변 원문을 볼 수 있어요.
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-5">
        {check.questions.map((q) => (
          <li key={q.url}>
            <a href={q.url} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-espresso">
              {q.text}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3">빠진 카페인을 적어 넣은 답변</p>
      <ul className="flex flex-wrap gap-x-5">
        {/* 작은 로스터리를 물은 질문에는 우리가 수치를 아는 카페가 나오지 않는다 */}
        {check.questions.filter((q) => !q.text.includes("로스터리")).map((q) => (
          <li key={q.url}>
            <Link to={`/answers/${q.url.split("/").at(-1)}`} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-espresso">
              {q.text}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
