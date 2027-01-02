import { Link } from "react-router";
import { round1, shortName } from "../catalog/format";
import type { Catalog } from "../catalog/types";
import { ADULT_LIMIT_MG, ADULT_LIMIT_URL, namedDrinks, twoIsOver } from "./facts";

// AI가 이름을 말한 음료를 두 잔 마시면 하루 권고량을 넘는지. AI 답변과 카페 공식 수치를 합쳐야 알 수 있다
export function TwoCups({ catalog, as: Title = "h2" }: { catalog: Catalog; as?: "h2" | "h3" }) {
  const sample = catalog.answers?.sample;
  const rows = sample ? namedDrinks(sample, catalog) : [];
  const over = rows.filter(twoIsOver).length;
  if (!sample || rows.length < 3) return null;
  const top = Math.max(ADULT_LIMIT_MG, rows[0].drink.caffeineMg! * 2);

  return (
    <div className="two-cups">
      <Title>
        AI가 말한 음료 {rows.length}개 중 {over}개는 두{"\u00a0"}잔이면 하루 권고량 {ADULT_LIMIT_MG}{"\u00a0"}mg을 넘어요
      </Title>
      <table>
        <caption>두 잔에 든 카페인. 세로줄이 성인 하루 권고량이에요.</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">음료와 말한 AI</th>
            <th scope="col">두 잔의 카페인</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.drink.id} data-over={twoIsOver(row) || undefined}>
              <th scope="row">
                {shortName(row.brand.name)} {row.drink.name} <small>{row.ais.join(", ")}</small>
              </th>
              <td>
                <span className="two-bar" aria-hidden="true">
                  <i style={{ width: `${((row.drink.caffeineMg! * 2) / top) * 100}%` }} />
                  <u style={{ left: `${(ADULT_LIMIT_MG / top) * 100}%` }} />
                </span>
                <a href={row.drink.url}>{round1(row.drink.caffeineMg! * 2)} mg</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="two-source">
        <Link to={`/answers/${sample.slug}`}>AI 답변 {sample.answers.length}개</Link>와 카페 공식 수치를 합쳐 계산했어요. 권고량은{" "}
        <a href={ADULT_LIMIT_URL}>식품의약품안전처</a> 기준이에요.
      </p>
    </div>
  );
}
