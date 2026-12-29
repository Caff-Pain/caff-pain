import { Link } from "react-router";
import { lattes } from "../after/after";
import { found, totalAnswers } from "../answers/words";
import { round1, shortName } from "../catalog/format";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog } from "../catalog/types";

// GenRank.com의 AI 답변 수와 카페의 공식 카페인 수치를 합쳐야 보이는 사실. 자료가 바뀌면 글도 바뀐다
export function Discovery({ catalog }: { catalog: Catalog }) {
  const rows = lattes(catalog)
    .map(({ brand, drink }) => ({ brand, drink, mg: drink.caffeineMg!, per: (drink.caffeineMg! / drink.sizeMl) * 100 }))
    .sort((a, b) => b.brand.answers - a.brand.answers);
  const [most, least] = [rows[0], rows.at(-1)];
  if (!most || !least || !least.mg) return null;
  const times = round1(most.mg / least.mg);
  const same = round1(most.per / least.per);
  const top = Math.max(...rows.map((r) => r.mg));
  const said = Math.max(1, most.brand.answers);
  const check = catalog.answers;

  return (
    <section className="found" aria-labelledby="found-title">
      <div className="found-in">
        <h2 id="found-title">
          {times >= 1.5
            ? `AI가 가장 많이 말한 카페의 라떼는, 가장 적게 말한 카페보다 카페인이 ${times}배예요`
            : "AI가 많이 말한 카페라고 라떼의 카페인이 더 많지는 않아요"}
        </h2>
        <p className="found-lead">
          {times >= 1.5 && `${most.brand.name} ${most.mg} mg, ${least.brand.name} ${least.mg} mg. 5개 카페를 견준 결과이고, 컵 크기를 똑같이 100 mL로 맞춰도 ${same}배예요. `}
          {!!check?.ais.length && (
            <>
              그런데 커피를 물은 AI 답변 {totalAnswers(check)}개 중 카페인 양을 알려 준 답변은 <strong>{found(check, "caffeineAmount")}개</strong>였어요.
            </>
          )}
        </p>
        <table>
          <caption className="sr-only">카페마다 AI 답변에 나온 횟수와 따뜻한 카페라떼 한 잔의 카페인</caption>
          <thead>
            <tr>
              <th scope="col">카페</th>
              <th scope="col">나온 AI 답변</th>
              <th scope="col">라떼 한 잔의 카페인</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ brand, drink, mg, per }) => (
              <tr key={brand.id}>
                <th scope="row">{shortName(brand.name)}</th>
                <td>
                  <span className="found-bar bg-espresso" style={{ width: `${(brand.answers / said) * 100}%` }} aria-hidden="true" />
                  {brand.url ? <a href={brand.url}>{brand.answers}개</a> : `${brand.answers}개`}
                </td>
                <td>
                  <span className="found-bar bg-rust" style={{ width: `${(mg / top) * 100}%` }} aria-hidden="true" />
                  <a href={drink.url}>{mg} mg</a>{" "}
                  <small>
                    {drink.sizeMl} mL, 100 mL당 {round1(per)} mg
                  </small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="found-foot">
          <GenRankSource catalog={catalog} />
          <p className="text-sm text-mocha">카페인은 카페 공식 자료의 수치예요. 숫자를 누르면 원래 자료가 열려요. 두 수치 사이에 까닭이 있다는 뜻은 아니에요.</p>
          <p className="mt-2 flex flex-wrap gap-x-5">
            <Link to="/answers">AI 답변에서 빠진 말</Link>
            <Link to="/after">한 잔이 지운 메뉴</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
