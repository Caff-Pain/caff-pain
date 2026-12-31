import { ShareButton } from "../after/ShareButton";
import type { AmountCount, Catalog } from "../catalog/types";
import { gapOf } from "./words";

const ICED_AMERICANO = /^(아이스 )?(카페 )?아메리카노$/;

// 카페인 양을 알려 준 답변이 커피와 에너지 음료에서 얼마나 다른지. 답변 하나가 칸 하나다
export function AmountGap({ catalog, as: Title = "h2" }: { catalog: Catalog; as?: "h2" | "h3" }) {
  const check = catalog.answers;
  const gap = check && gapOf(check);
  if (!check || !gap) return null;
  const { coffee, energy } = gap;
  const total = coffee.answers + energy.answers;
  const cups = catalog.drinks.flatMap((d) => (d.temp === "ice" && ICED_AMERICANO.test(d.name) && d.caffeineMg ? [d.caffeineMg] : []));

  return (
    <div className="gap-fact">
      <Title>AI는 에너지 음료의 카페인은 종종 알려 주지만, 커피의 카페인은 거의 말하지 않아요</Title>
      <dl>
        <Row label="커피를 물은 답변" count={coffee} />
        <Row label="에너지 음료를 물은 답변" count={energy} />
      </dl>
      <p className="found-lead">
        칠한 칸이 카페인 양을 mg으로 알려 준 답변이에요.
        {cups.length > 1 && ` 카페에서 파는 아이스 아메리카노 한 잔에는 카페인이 ${Math.min(...cups)}~${Math.max(...cups)} mg 들어 있어서, 이 화면이 대신 알려 드려요.`}
      </p>
      <details>
        <summary>어떻게 세었는지, 답변 원문 보기</summary>
        <p>
          GenRank.com이 {check.week.replaceAll("-", ".")} 주에 측정한 AI 답변 {total}개를 읽었어요. 카페인을 직접 물은 질문은 뺐고, 하루 권고량만 적은 답변은 세지 않았어요. 질문을 누르면 답변 원문이 열려요.
        </p>
        {[coffee, energy].map((c, i) => (
          <ul key={i} aria-label={i ? "에너지 음료 질문" : "커피 질문"}>
            {c.questions.map((q) => (
              <li key={q.url}>
                <a href={q.url}>{q.text}</a>
              </li>
            ))}
          </ul>
        ))}
      </details>
      <ShareButton
        path="/answers"
        text={`AI에게 커피를 물은 답변 ${coffee.answers}개 중 카페인 양을 알려 준 답변은 ${coffee.amounts}개. 에너지 음료는 ${energy.answers}개 중 ${energy.amounts}개였어요.`}
        className="min-h-11! text-sm"
      />
    </div>
  );
}

function Row({ label, count }: { label: string; count: AmountCount }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <strong>{count.answers}개 중 {count.amounts}개</strong>
        <span className="gap-dots" aria-hidden="true">
          {Array.from({ length: count.answers }, (_, i) => (
            <i key={i} data-on={i < count.amounts || undefined} />
          ))}
        </span>
      </dd>
    </div>
  );
}
