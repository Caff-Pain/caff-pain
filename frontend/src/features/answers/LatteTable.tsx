import { lattes } from "../after/after";
import { round1, shortName } from "../catalog/format";
import type { Catalog } from "../catalog/types";

// 카페가 AI 답변에 나온 횟수와 라떼 한 잔의 카페인. 자료가 바뀌면 글도 바뀐다
export function LatteTable({ catalog }: { catalog: Catalog }) {
  const rows = lattes(catalog)
    .map(({ brand, drink }) => ({ brand, drink, mg: drink.caffeineMg!, per: (drink.caffeineMg! / drink.sizeMl) * 100 }))
    .sort((a, b) => b.brand.answers - a.brand.answers);
  const [most, least] = [rows[0], rows.at(-1)];
  if (!most || !least || !least.mg) return null;
  const times = round1(most.mg / least.mg);
  const top = Math.max(...rows.map((r) => r.mg));
  const said = Math.max(1, most.brand.answers);

  return (
    <div className="latte">
      <h2>
        {times >= 1.5
          ? `AI가 가장 많이 말한 카페의 라떼는, 가장 적게 말한 카페보다 카페인이 ${times}배예요`
          : "AI가 많이 말한 카페라고 라떼의 카페인이 더 많지는 않아요"}
      </h2>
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
                <span className="latte-bar bg-espresso" style={{ width: `${(brand.answers / said) * 100}%` }} aria-hidden="true" />
                {brand.url ? <a href={brand.url}>{brand.answers}개</a> : `${brand.answers}개`}
              </td>
              <td>
                <span className="latte-bar bg-rust" style={{ width: `${(mg / top) * 100}%` }} aria-hidden="true" />
                <a href={drink.url}>{mg} mg</a>{" "}
                <small>
                  {drink.sizeMl} mL, 100 mL당 {round1(per)} mg
                </small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-mocha">
        컵 크기를 똑같이 100 mL로 맞추면 {round1(most.per / least.per)}배예요. 두 수치 사이에 까닭이 있다는 뜻은 아니에요.
      </p>
    </div>
  );
}
