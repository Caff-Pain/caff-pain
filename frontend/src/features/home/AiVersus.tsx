import { useEffect, useState } from "react";
import { ShareButton } from "../after/ShareButton";
import type { Goal } from "../after/after";
import { mapUrl } from "../catalog/format";
import type { Catalog, Drink } from "../catalog/types";
import { fill } from "../cup/fill";
import { TodayCup } from "../cup/TodayCup";
import type { Suggestion } from "./suggest";
import { pickOfAi } from "./versus";

// 같은 내 컵에 두 가지를 부어 본다.
// 왼쪽: 고른 AI가 가장 많이 말한 카페의 라떼, 오른쪽: 내 컵에 남은 만큼 고른 음료
export function AiVersus({ catalog, had, goal, temp, best, onOrder }: {
  catalog: Catalog;
  // 오늘 이미 마신 음료
  had: Drink[];
  goal: Goal;
  temp: Drink["temp"];
  best: Suggestion | undefined;
  onOrder: (s: Suggestion) => void;
}) {
  const [aiId, setAiId] = useState(catalog.ais[0]?.id);
  // 공유받은 주소(/?ai=)로 열면 그 AI를 고른 채로 시작한다
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("ai");
    if (asked && catalog.ais.some((a) => a.id === asked)) setAiId(asked);
  }, [catalog.ais]);

  const ai = catalog.ais.find((a) => a.id === aiId) ?? catalog.ais[0];
  const pick = ai && pickOfAi(catalog, ai.id, temp);
  if (!ai || !pick) return null;
  const byAi = fill([...had, pick.drink], goal);
  const byCup = best && fill([...had, best.drink], goal);

  return (
    <section className="versus" aria-labelledby="versus-title">
      <h2 id="versus-title">AI 말대로 한 잔 더 마시면?</h2>
      <div className="versus-ais" role="group" aria-label="평소 쓰는 AI">
        {catalog.ais.map((a) => (
          <button key={a.id} type="button" className="press" aria-pressed={a.id === ai.id} onClick={() => setAiId(a.id)}>
            {a.name}
          </button>
        ))}
      </div>
      <div className="versus-cups" aria-live="polite">
        <div className="versus-side" data-over={byAi.over.length > 0}>
          <h3>{ai.name} 말대로</h3>
          <TodayCup fill={byAi} last={pick.drink} goal={goal} canAsk={false} />
          <p className="versus-result">{byAi.over.length ? `${byAi.over.join(", ")} 넘쳐요` : "하루 목표 안이에요"}</p>
          <p className="versus-drink">
            <b>
              {pick.brand.name} {pick.drink.name}
            </b>
            {pick.brand.url ? (
              <a href={pick.brand.url}>
                {ai.name} 답변에 {pick.said}번 나옴{pick.tied && " (다른 카페와 같음)"}
              </a>
            ) : (
              <span>
                {ai.name} 답변에 {pick.said}번 나옴
              </span>
            )}
          </p>
        </div>
        <div className="versus-side">
          <h3>내 컵대로</h3>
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
          {catalog.brands.length}개 카페 가운데 고른 AI의 최근 4주 답변에 가장 많이 나온 카페의 라떼를 부었어요. 하루 목표는 카페인 {goal.caffeineMg} mg, 당류 {goal.sugarG} g이에요.
        </p>
        <ShareButton
          path={`/?ai=${encodeURIComponent(ai.id)}`}
          text={`${ai.name} 말대로 한 잔 더 마시면 카페인 ${byAi.caffeineMg} mg${byAi.over.length ? ", 컵이 넘쳐요" : ""}. 내 컵은 어떨까요?`}
          className="min-h-11! text-sm"
        />
      </div>
    </section>
  );
}
