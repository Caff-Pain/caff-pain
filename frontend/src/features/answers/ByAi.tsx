import { useState } from "react";
import { Link } from "react-router";
import { RadioGroup } from "../../components/ui/Choice";
import { countLeft, DAY_GOAL, lattes } from "../after/after";
import type { Catalog } from "../catalog/types";

// 고른 AI가 자주 말한 카페를 그대로 따라갔을 때, 두 번째 잔이 얼마나 남는지
export function ByAi({ catalog }: { catalog: Catalog }) {
  const { ais, drinks } = catalog;
  const [id, setId] = useState(ais[0]?.id);
  const ai = ais.find((a) => a.id === id);
  if (!ai) return null;

  const words = catalog.answers?.ais.find((a) => a.id === ai.id);
  const rows = lattes(catalog)
    .map((r) => ({ ...r, said: r.brand.mentions[ai.id] ?? 0, left: countLeft(r.drink, drinks, DAY_GOAL) }))
    .sort((a, b) => b.said - a.said);
  const most = Math.max(1, ...rows.map((r) => r.said));
  // 언급한 횟수가 같으면 함께 보여 준다
  const tops = rows.filter((r) => r.said === most);
  // 두 번째 잔이 가장 많이 남는데 이 AI는 한 번도 말하지 않은 카페
  const best = rows.reduce((a, b) => (b.left > a.left ? b : a), rows[0]);

  return (
    <section>
      <h2 className="text-2xl font-bold sm:text-3xl">평소 어떤 AI에게 물어보세요?</h2>
      <div className="mt-4">
        <RadioGroup name="ai" value={ai.id} onChange={setId} options={ais.map((a) => ({ value: a.id, label: a.name }))} />
      </div>
      <div aria-live="polite">
        {tops.length > 0 && (
          <p className="mt-6 max-w-2xl text-lg">
            {ai.name} 답변에는 <strong>{tops.map((r) => r.brand.name).join(", ")}</strong> 이름이 가장 많이 나왔어요. 따뜻한 카페라떼 한 잔 뒤 하루
            목표 안에서 더 마실 수 있는 음료는 {drinks.length}개 중 <strong>{tops.map((r) => tops.length > 1 ? `${r.brand.name} ${r.left}개` : `${r.left}개`).join(", ")}</strong>
            예요.
          </p>
        )}
        {best && best.said === 0 && (
          <p className="mt-3 max-w-2xl bg-butter px-4 py-3 text-lg">
            라떼 뒤에 가장 많이 남는 카페는 <strong>{best.brand.name}</strong>({best.left}개)인데, {ai.name}의 최근 4주 답변에는 이름이 한 번도 안
            나왔어요.
          </p>
        )}
        {words && (
          <p className="mt-2 max-w-2xl text-mocha">
            이번 주 답변 {words.answers}개 중 카페인이라는 말이 나온 답변은 {words.caffeine}개, 카페인 양을 적은 답변은 {words.caffeineAmount}
            개, 당류를 말한 답변은 {words.sugar}개였어요.
          </p>
        )}
        <ul className="mt-6 border-t border-espresso">
          {rows.map(({ brand, drink, said, left }) => (
            <li key={brand.id} className="grid gap-x-8 gap-y-2 border-b border-line py-4 sm:grid-cols-[10rem_1fr_auto] sm:items-center">
              <span className="font-bold">{brand.name}</span>
              <span className="flex items-center gap-3">
                <span className="h-3 flex-1 bg-line" aria-hidden="true">
                  <span className="block h-full bg-honey" style={{ width: `${(said / most) * 100}%` }} />
                </span>
                {brand.url ? (
                  <a href={brand.url} className="shrink-0 text-sm underline underline-offset-4">
                    {said}번 언급
                  </a>
                ) : (
                  <span className="shrink-0 text-sm">{said}번 언급</span>
                )}
              </span>
              <Link to={`/after/${drink.id}`} className="underline underline-offset-4">
                라떼 한 잔 뒤 <strong className="text-xl tabular-nums">{left}</strong>개 남음
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
