import { Link } from "react-router";
import { TwoCups } from "../answers/TwoCups";
import { gapOf } from "../answers/words";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog } from "../catalog/types";

// GenRank.com의 AI 답변과 카페 공식 수치를 합쳐야 보이는 사실. 자료가 바뀌면 글도 바뀐다
export function Discovery({ catalog }: { catalog: Catalog }) {
  const gap = catalog.answers && gapOf(catalog.answers);
  if (!catalog.answers) return null;
  return (
    <section className="found" aria-label="자료에서 찾은 사실">
      <div className="found-in">
        <TwoCups catalog={catalog} />
        {gap && (
          <p className="found-gap">
            그런데 커피를 물은 AI 답변 {gap.coffee.answers}개 중 카페인 양을 알려 준 답변은 <strong>{gap.coffee.amounts}개</strong>였어요. 에너지 음료는{" "}
            {gap.energy.answers}개 중 {gap.energy.amounts}개였어요. <Link to="/answers">세어 본 답변 보기</Link>
          </p>
        )}
        <GenRankSource catalog={catalog} />
      </div>
    </section>
  );
}
