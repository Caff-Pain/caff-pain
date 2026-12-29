import { Link, useParams } from "react-router";
import { Page } from "../../components/layout/Page";
import { ButtonLink } from "../../components/ui/Button";
import { Slides } from "../../components/ui/Slides";
import { NotFoundPage } from "../site/InfoPages";
import { WithCatalog } from "./CatalogContext";
import { DrinkSearch } from "./DrinkSearch";
import { DrinkList } from "./DrinkList";
import { GenRankSource, Mentions } from "./GenRankLink";
import { PICKS } from "./picks";

const CHECK_AGAIN = "알레르기 성분은 매장에서 섞일 수 있으니 주문할 때 다시 확인해 주세요.";

export function BrandsPage() {
  return (
    <Page title="카페별 음료" lead="AI가 추천한 카페의 당류, 카페인, 알레르기 정보를 공식 메뉴에서 옮겼어요.">
      <WithCatalog>
        {(catalog) => (
          <Slides
            label="카페별 음료"
            slides={[
              {
                id: "cafes",
                title: "카페로 찾기",
                content: (
                  <>
            <DrinkSearch catalog={catalog} />
            <ul className="border-t border-line">
              {catalog.brands.map((b) => {
                const own = catalog.drinks.filter((d) => d.brandId === b.id);
                return (
                  <li key={b.id} className="grid gap-x-10 gap-y-4 border-b border-line py-6 md:grid-cols-[1fr_1.4fr] md:items-center">
                    <div>
                      <h2 className="text-2xl font-bold">
                        <Link to={`/brands/${b.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                          {b.name}
                        </Link>
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-3 text-mocha [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
                        <Dots on={b.aiMentions} total={catalog.aiTotal} />
                        <Mentions brand={b} />
                      </div>
                    </div>
                    <dl className="grid grid-cols-3 gap-3">
                      {PICKS.map((p) => (
                        <div key={p.id} className="flex flex-col justify-between gap-1">
                          <dt className="text-sm text-mocha">{p.short}</dt>
                          <dd className="tabular-nums">
                            <strong className="text-2xl">{own.filter(p.match).length}</strong>
                            <span className="text-mocha">/{own.length}개</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4">
              <GenRankSource catalog={catalog} />
            </div>
                  </>
                ),
              },
              {
                id: "picks",
                title: "조건으로 찾기",
                content: (
            <ul className="-mt-6">
              {PICKS.map((p) => (
                <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-4">
                  <Link to={`/picks/${p.id}`} className="font-bold underline underline-offset-4">
                    {p.title}
                  </Link>
                  <span className="text-mocha">
                    {catalog.drinks.length}개 중 {catalog.drinks.filter(p.match).length}개
                  </span>
                </li>
              ))}
            </ul>
                ),
              },
            ]}
          />
        )}
      </WithCatalog>
    </Page>
  );
}

export function BrandPage() {
  const { id } = useParams();
  return (
    <WithCatalog>
      {(catalog) => {
        const brand = catalog.brands.find((b) => b.id === id);
        if (!brand) return <NotFoundPage />;
        return (
          <Page
            title={`${brand.name} 음료의 당류와 카페인`}
            lead={`${brand.name} 공식 메뉴에서 옮긴 당류, 카페인, 알레르기 정보예요.`}
          >
            <p className="mb-6 text-mocha">
              <Mentions brand={brand} />
            </p>
            <DrinkList drinks={catalog.drinks.filter((d) => d.brandId === brand.id)} catalog={catalog} />
            <Foot />
            <GenRankSource catalog={catalog} />
          </Page>
        );
      }}
    </WithCatalog>
  );
}

export function PickPage() {
  const { id } = useParams();
  const pick = PICKS.find((p) => p.id === id);
  if (!pick) return <NotFoundPage />;
  return (
    <Page title={pick.title} lead={pick.lead}>
      <WithCatalog>
        {(catalog) => {
          const drinks = catalog.drinks.filter(pick.match);
          return (
            <>
              <p className="mb-6 font-bold">
                {catalog.brands.length}개 카페의 음료 {catalog.drinks.length}개 중 {drinks.length}개
              </p>
              <DrinkList drinks={drinks} catalog={catalog} showBrand />
              <Foot />
              <GenRankSource catalog={catalog} />
            </>
          );
        }}
      </WithCatalog>
    </Page>
  );
}

// 이 카페를 언급한 AI 수를 점으로 보여 준다
function Dots({ on, total }: { on: number; total: number }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`size-3 rounded-full ${i < on ? "bg-tangerine" : "bg-line"}`} />
      ))}
    </span>
  );
}

function Foot() {
  return (
    <div className="mt-6 mb-4">
      <p className="text-sm text-mocha">{CHECK_AGAIN}</p>
      <ButtonLink to="/" className="mt-5">
        아까 마신 음료로 골라 보기
      </ButtonLink>
    </div>
  );
}
