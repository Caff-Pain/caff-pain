import { Link, useParams } from "react-router";
import { Page } from "../../components/layout/Page";
import { ButtonLink } from "../../components/ui/Button";
import { NotFoundPage } from "../site/InfoPages";
import { WithCatalog } from "./CatalogContext";
import { DrinkList } from "./DrinkList";
import { GenRankSource, Mentions } from "./GenRankLink";
import { PICKS } from "./picks";

const CHECK_AGAIN = "알레르기 성분은 매장에서 섞일 수 있으니 주문할 때 다시 확인해 주세요.";

export function BrandsPage() {
  return (
    <Page title="카페별 음료" lead="AI가 추천한 카페의 당류, 카페인, 알레르기 정보를 공식 메뉴에서 옮겼어요.">
      <WithCatalog>
        {(catalog) => (
          <>
            <ul className="border-t border-line">
              {catalog.brands.map((b) => (
                <li key={b.id} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-5">
                  <h2 className="text-xl font-bold">
                    <Link to={`/brands/${b.id}`} className="underline underline-offset-4">
                      {b.name}
                    </Link>
                  </h2>
                  <p className="text-mocha">
                    <Mentions brand={b} catalog={catalog} />, 음료 {catalog.drinks.filter((d) => d.brandId === b.id).length}개
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <GenRankSource catalog={catalog} />
            </div>
            <h2 className="mt-14 text-xl font-bold">조건으로 찾기</h2>
            <ul className="mt-3 border-t border-line">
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
          </>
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
              <Mentions brand={brand} catalog={catalog} />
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
