import { SITE } from "../../lib/site";
import { weeks } from "./format";
import type { Brand, Catalog } from "./types";

const link = "underline underline-offset-4 hover:text-espresso";

// 이 브랜드가 나온 AI 답변 수. 누르면 GenRank.com의 브랜드 페이지로 간다
export function Mentions({ brand }: { brand: Brand }) {
  const text = `AI 답변 ${brand.answers}개에 나옴`;
  return brand.url ? (
    <a href={brand.url} className={link}>
      {text}, GenRank.com에서 보기
    </a>
  ) : (
    <span>{text}</span>
  );
}

// 좁은 칸에 쓰는 짧은 링크
export function GenRankCount({ brand }: { brand: Brand }) {
  const text = `답변 ${brand.answers}개`;
  return brand.url ? (
    <a href={brand.url} className={`${link} inline-flex min-h-8 items-center`} aria-label={`AI ${text}에 나온 ${brand.name}, GenRank.com에서 보기`}>
      {text}
    </a>
  ) : (
    <>{text}</>
  );
}

// 자료 옆에 붙이는 출처와 측정 주
export function GenRankSource({ catalog }: { catalog: Catalog }) {
  return (
    <p className="text-sm text-mocha">
      AI 추천 출처:{" "}
      <a href={SITE.genrankCafes} className={`${link} font-bold text-espresso`}>
        GenRank.com 카페 및 베이커리
      </a>
      , {weeks(catalog)} 주 측정
    </p>
  );
}
