import type { Allergen } from "../profile/types";
import { allergyOf } from "../home/suggest";
import { GenRankCount } from "./GenRankLink";
import { weeks } from "./format";
import type { Brand, Catalog, Drink } from "./types";

const day = (date: string) => date.replaceAll("-", ".");

// 고르기 전에 볼 네 가지: 알레르기, 크기, AI 언급, 확인한 날
export function DrinkFacts({ drink, brand, catalog, avoid }: { drink: Drink; brand: Brand; catalog: Catalog; avoid: Allergen[] }) {
  const mine = allergyOf(drink, avoid);
  const warn = avoid.length > 0 && mine.state !== "clear";
  const mixed = drink.mayContain;
  return (
    <>
    <dl className="facts">
      <div className={`facts-full ${warn ? "bg-apricot" : ""}`}>
        <dt>알레르기</dt>
        <dd>
          {warn && mine.state !== "unknown" && (
            <strong className="block text-rust">
              피할 {mine.found.join(", ")} {mine.state === "contains" ? "포함" : "섞일 수 있음"}
            </strong>
          )}
          {drink.allergens === null ? "정보 없음" : drink.allergens.length ? `${drink.allergens.join(", ")} 포함` : "표시에 없음"}
          {mixed.length > 0 && (
            <span className="block font-normal">
              섞일 수 있음: {mixed.slice(0, 5).join(", ")}
              {mixed.length > 5 && ` 외 ${mixed.length - 5}가지`}
            </span>
          )}
        </dd>
      </div>
      <div>
        <dt>크기</dt>
        <dd>{drink.sizeMl} mL</dd>
      </div>
      <div>
        <dt>AI 추천</dt>
        <dd>
          <GenRankCount brand={brand} />
        </dd>
      </div>
      <div>
        <dt>공식 메뉴</dt>
        <dd>
          <a href={drink.url} className="underline underline-offset-4">
            {day(drink.checkedAt).slice(2)} 확인
          </a>
        </dd>
      </div>
    </dl>
    <p className="mt-2 text-[.8125rem] text-mocha">AI 추천: GenRank.com {weeks(catalog)} 주 측정</p>
    </>
  );
}
