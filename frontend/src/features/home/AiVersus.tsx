import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ShareButton } from "../after/ShareButton";
import type { Goal } from "../after/after";
import type { Brand, Catalog, Drink } from "../catalog/types";
import { fill } from "../cup/fill";
import { TodayCup } from "../cup/TodayCup";
import { marksOf, readAnswer } from "../redpen/read";
import { RedPen } from "../redpen/RedPen";
import type { Suggestion } from "./suggest";
import { pickOfAi } from "./versus";

// AI가 실제로 한 답변에 빠진 카페인을 적고, 그 음료를 내 컵에 부어 본다.
// 왼쪽: 답변에 나온 음료, 오른쪽: 내 컵에 남은 만큼 고른 음료
export function AiVersus({ catalog, had, goal, temp, best }: {
  catalog: Catalog;
  // 오늘 이미 마신 음료
  had: Drink[];
  goal: Goal;
  temp: Drink["temp"];
  best: Suggestion | undefined;
}) {
  const [aiId, setAiId] = useState(catalog.ais[0]?.id);
  // 공유받은 주소(/?ai=)로 열면 그 AI를 고른 채로 시작한다
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("ai");
    if (asked && catalog.ais.some((a) => a.id === asked)) setAiId(asked);
  }, [catalog.ais]);

  const sample = catalog.answers?.sample;
  const ai = catalog.ais.find((a) => a.id === aiId) ?? catalog.ais[0];
  const text = sample?.answers.find((a) => a.id === ai?.id)?.text ?? "";
  const lines = useMemo(() => readAnswer(text, catalog), [text, catalog]);
  const marks = marksOf(lines);
  if (!ai) return null;

  // 답변에 나온 음료. 음료를 말하지 않았으면 먼저 말한 카페의 아이스 아메리카노
  const mark = marks.find((m) => m.kind === "drink") ?? marks[0];
  const pick: { brand: Brand; drink: Drink } | null = mark ?? pickOfAi(catalog, ai.id, temp);
  const byAi = pick && fill([...had, pick.drink], goal);
  const byCup = best && fill([...had, best.drink], goal);

  return (
    <section className="versus" aria-labelledby="versus-title">
      <div className="versus-head">
        <h2 id="versus-title">AI가 빠뜨린 카페인</h2>
        <select aria-label="평소 쓰는 AI" value={ai.id} onChange={(e) => setAiId(e.target.value)}>
          {catalog.ais.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      {sample && (
        <p className="pen-q">
          <a href={sample.question.url}>“{sample.question.text}”</a>에 {ai.name}가 한 답변이에요.
        </p>
      )}
      <div aria-live="polite">
        {mark ? (
          <RedPen lines={lines} catalog={catalog} had={had} goal={goal} limit={1} />
        ) : (
          sample && <p className="pen-none">이번 주 {ai.name} 답변에는 수치를 확인한 카페가 나오지 않았어요.</p>
        )}
      </div>
      {pick && byAi && (
        <div className="versus-cups" aria-live="polite">
          <div className="versus-side" data-over={byAi.over.length > 0}>
            <h3>AI 말대로</h3>
            <TodayCup fill={byAi} last={pick.drink} goal={goal} canAsk={false} amounts={false} />
            <p className="versus-result">{byAi.over.length ? `${byAi.over.join(", ")} 넘쳐요` : "하루 목표 안이에요"}</p>
            <p className="versus-drink">
              {pick.brand.name} {pick.drink.name}
            </p>
          </div>
          <div className="versus-side">
            <h3>내 컵대로</h3>
            {best && byCup ? (
              <>
                <TodayCup fill={byCup} last={best.drink} goal={goal} canAsk={false} amounts={false} />
                <p className="versus-result">하루 목표 안이에요</p>
                <p className="versus-drink">
                  {best.brand.name} {best.drink.name}
                </p>
              </>
            ) : (
              <p className="versus-none">목표가 다 찼어요</p>
            )}
          </div>
        </div>
      )}
      <div className="versus-more">
        {sample && <Link to={`/answers/${sample.slug}`}>답변 {sample.answers.length}개 모두 보기</Link>}
        <Link to="/pen">내가 받은 답변에 적기</Link>
        {pick && (
          <ShareButton
            path={`/?ai=${encodeURIComponent(ai.id)}`}
            text={`${ai.name}가 말한 ${pick.brand.name} ${pick.drink.name}에는 카페인이 ${pick.drink.caffeineMg} mg. 답변에는 그 말이 없었어요. 내가 쓰는 AI는 어떨까요?`}
            className="min-h-11! text-sm"
          />
        )}
      </div>
    </section>
  );
}
