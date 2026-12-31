import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ShareButton } from "../after/ShareButton";
import type { Goal } from "../after/after";
import { mapUrl } from "../catalog/format";
import type { Brand, Catalog, Drink } from "../catalog/types";
import { fill } from "../cup/fill";
import { TodayCup } from "../cup/TodayCup";
import { AskAgain } from "../redpen/AskAgain";
import { PasteAnswer } from "../redpen/PasteAnswer";
import { marksOf, readAnswer, saidAmounts } from "../redpen/read";
import { RedPen } from "../redpen/RedPen";
import type { Suggestion } from "./suggest";
import { pickOfAi } from "./versus";

// AI가 실제로 한 답변에 빠진 카페인을 적고, 그 음료를 내 컵에 부어 본다.
// 왼쪽: 답변에 나온 음료, 오른쪽: 내 컵에 남은 만큼 고른 음료
export function AiVersus({ catalog, had, goal, temp, left, best, onOrder }: {
  catalog: Catalog;
  // 오늘 이미 마신 음료
  had: Drink[];
  goal: Goal;
  temp: Drink["temp"];
  left: Goal;
  best: Suggestion | undefined;
  onOrder: (s: Suggestion) => void;
}) {
  const [aiId, setAiId] = useState(catalog.ais[0]?.id);
  const [mine, setMine] = useState("");
  // 공유받은 주소(/?ai=)로 열면 그 AI를 고른 채로 시작한다
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("ai");
    if (asked && catalog.ais.some((a) => a.id === asked)) setAiId(asked);
  }, [catalog.ais]);

  const sample = catalog.answers?.sample;
  const ai = catalog.ais.find((a) => a.id === aiId) ?? catalog.ais[0];
  const text = mine || (sample?.answers.find((a) => a.id === ai?.id)?.text ?? "");
  const lines = useMemo(() => readAnswer(text, catalog), [text, catalog]);
  const marks = marksOf(lines);
  if (!ai) return null;

  // 답변에 나온 음료. 음료를 말하지 않았으면 먼저 말한 카페의 아이스 아메리카노
  const mark = marks.find((m) => m.kind === "drink") ?? marks[0];
  const usual = mine ? null : pickOfAi(catalog, ai.id, temp);
  const pick: { brand: Brand; drink: Drink } | null = mark ?? usual;
  const who = mine ? "붙여 넣은 답변" : ai.name;
  const byAi = pick && fill([...had, pick.drink], goal);
  const byCup = best && fill([...had, best.drink], goal);
  const amounts = saidAmounts(text);

  return (
    <section className="versus" aria-labelledby="versus-title">
      <h2 id="versus-title">AI 답변에 빠진 카페인을 적어 드려요</h2>
      {sample && (
        <p className="versus-ask">
          “{sample.question.text}”라고 물었을 때 {catalog.ais.length}곳의 AI가 한 답변이에요.
        </p>
      )}
      <div className="versus-ais" role="group" aria-label="평소 쓰는 AI">
        {catalog.ais.map((a) => (
          <button
            key={a.id}
            type="button"
            className="press"
            aria-pressed={!mine && a.id === ai.id}
            onClick={() => {
              setMine("");
              setAiId(a.id);
            }}
          >
            {a.name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {marks.length > 0 ? (
          <>
            <RedPen lines={lines} catalog={catalog} had={had} goal={goal} limit={mine ? 12 : 4} />
            <p className="pen-sum">
              {who === ai.name ? `${ai.name} 답변` : who}에 카페인 양은 <strong>{amounts ? `${amounts}번` : "한 번도"}</strong> {amounts ? "나와요" : "안 나와요"}. 빨간 글씨는 카페 공식 수치예요.{" "}
              {sample && !mine && <Link to={`/answers/${sample.slug}`}>답변 {sample.answers.length}개 모두 보기</Link>}
            </p>
          </>
        ) : (
          text && <p className="pen-sum">이 답변에는 우리가 수치를 확인한 {catalog.brands.map((b) => b.name).join(", ")} 음료가 없어요.</p>
        )}
      </div>
      <PasteAnswer key={mine} value={mine} onChange={setMine} />

      {pick && byAi && (
        <>
          <h3 className="versus-then">AI 말대로 한 잔 더 마시면?</h3>
          <div className="versus-cups" aria-live="polite">
            <div className="versus-side" data-over={byAi.over.length > 0}>
              <h4>{mine ? "답변대로" : `${ai.name} 말대로`}</h4>
              <TodayCup fill={byAi} last={pick.drink} goal={goal} canAsk={false} />
              <p className="versus-result">{byAi.over.length ? `${byAi.over.join(", ")} 넘쳐요` : "하루 목표 안이에요"}</p>
              <p className="versus-drink">
                <b>
                  {pick.brand.name} {pick.drink.name}
                </b>
                {mine || !pick.brand.url ? (
                  <span>답변에 나온 카페</span>
                ) : (
                  <a href={pick.brand.url}>
                    {ai.name} 답변에 {pick.brand.mentions[ai.id] ?? 0}번 나온 카페
                  </a>
                )}
              </p>
            </div>
            <div className="versus-side">
              <h4>내 컵대로</h4>
              {best && byCup ? (
                <>
                  <TodayCup fill={byCup} last={best.drink} goal={goal} canAsk={false} />
                  <p className="versus-result">하루 목표 안이에요</p>
                  <p className="versus-drink">
                    <b>
                      {best.brand.name} {best.drink.name}
                    </b>
                    <span>카페인 {best.drink.caffeineMg} mg, 당류 {best.drink.sugarG} g</span>
                  </p>
                </>
              ) : (
                <p className="versus-none">오늘은 목표가 다 찼어요. 물이나 무가당 차를 골라 주세요.</p>
              )}
            </div>
          </div>
        </>
      )}
      {best && (
        <div className="versus-go">
          <button type="button" className="press" onClick={() => onOrder(best)}>
            {best.drink.name} 주문 화면 열기
          </button>
          <a href={mapUrl(best.brand.name)} className="press">
            가까운 {best.brand.name} 찾기
          </a>
        </div>
      )}
      <div className="versus-note">
        <p>
          왼쪽 컵에는 답변에 처음 나온 음료를 부었어요. 음료를 말하지 않은 답변은 처음 나온 카페의 아이스 아메리카노예요. 하루 목표는 카페인 {goal.caffeineMg} mg, 당류 {goal.sugarG} g이에요.
        </p>
        <AskAgain left={left} />
        {!mine && pick && byAi && (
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
