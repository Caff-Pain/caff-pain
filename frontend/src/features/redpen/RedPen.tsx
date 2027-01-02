import type { Goal } from "../after/after";
import type { Catalog, Drink } from "../catalog/types";
import { fill } from "../cup/fill";
import { excerpt, isMark, type Line, type Mark, marksOf, rankOf } from "./read";

// AI 답변에서 카페나 음료가 나온 문장을 옮기고, 빠진 카페인을 빨간 글씨로 적는다
export function RedPen({ lines, catalog, had, goal, limit = 40 }: { lines: Line[]; catalog: Catalog; had: Drink[]; goal: Goal; limit?: number }) {
  const marked = lines.filter((l) => l.some(isMark));
  // 자리가 모자라면 음료 이름을 말한 줄을 먼저 남긴다
  const keep = new Set([...marked].sort((a, b) => Number(hasDrink(b)) - Number(hasDrink(a))).slice(0, limit));
  return (
    <blockquote className="pen">
      {marked
        .filter((l) => keep.has(l))
        .map((line, i) => (
          <p key={i}>{excerpt(line).map((part, j) => (isMark(part) ? <Note key={j} mark={part} catalog={catalog} had={had} goal={goal} /> : part))}</p>
        ))}
    </blockquote>
  );
}

const hasDrink = (line: Line) => marksOf([line]).some((m) => m.kind === "drink");

function Note({ mark, catalog, had, goal }: { mark: Mark; catalog: Catalog; had: Drink[]; goal: Goal }) {
  const { drink, kind, said } = mark;
  const over = fill([...had, drink], goal).over.length > 0;
  const { rank, total } = rankOf(mark, catalog.drinks);
  const order = rank === 1 ? "가장 많음" : rank === total ? "가장 적음" : `${rank}번째로 많음`;
  return (
    <>
      <mark>{said}</mark>{" "}
      <ins data-over={(kind === "drink" && over) || undefined}>
        {kind === "drink" ? `카페인 ${drink.caffeineMg} mg, ${over ? "넘쳐요" : "안 넘쳐요"}` : `아이스 아메리카노 ${drink.caffeineMg} mg, ${total}곳 중 ${order}`}
      </ins>
    </>
  );
}
