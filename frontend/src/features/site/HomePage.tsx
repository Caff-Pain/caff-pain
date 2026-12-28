import { useEffect, useState } from "react";
import { Banner } from "../../components/ui/Banner";
import { Notice } from "../../components/ui/Notice";
import { Slides } from "../../components/ui/Slides";
import { usePageTitle } from "../../lib/usePageTitle";
import { AnswerTeaser } from "../answers/AnswerTeaser";
import { AfterCup, AfterNote } from "../after/AfterCup";
import { countLeft, DAY_GOAL, lattes } from "../after/after";
import { WithCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog } from "../catalog/types";
import { CompareExample } from "../recommend/Examples";
import { ComeBack } from "../recommend/ComeBack";
import { QuickStart } from "../recommend/QuickStart";

// 처음 들어온 사람에게 보여 주는 소개. 음료를 누르면 추천 화면(/app)으로 간다
export function HomePage() {
  usePageTitle();
  // 미리 만든 HTML과 같게 그린 다음에 주소를 확인한다
  const [withdrawn, setWithdrawn] = useState(false);
  useEffect(() => setWithdrawn(new URLSearchParams(window.location.search).has("withdrawn")), []);

  return (
    <>
      {withdrawn && (
        <div className="mx-auto max-w-5xl px-5 py-4 sm:px-8">
          <Notice role="status">탈퇴했어요. 저장된 정보를 모두 지웠어요.</Notice>
        </div>
      )}
      <Banner>
        <QuickStart />
      </Banner>

      {/* 휴대폰에서는 첫 화면만 보여 주고, 나머지는 메뉴에서 연다 */}
      <div className="mx-auto hidden max-w-5xl px-8 pt-10 pb-14 md:block">
        <WithCatalog>
          {(catalog) => (
            <Slides
              label="서비스 소개"
              slides={[
                ...(catalog.answers?.ais.length
                  ? [{ id: "answers", title: "AI가 안 한 말", content: <AnswerTeaser catalog={catalog} /> }]
                  : []),
                { id: "erased", title: "한 잔이 지운 메뉴", content: <ErasedMenu catalog={catalog} /> },
                { id: "compare", title: "순서가 바뀌는 예", content: <Compare catalog={catalog} /> },
                { id: "week", title: "지난 7일", content: <ComeBack catalog={catalog} /> },
              ]}
            />
          )}
        </WithCatalog>
        <p className="mt-6 text-sm text-mocha">알레르기 성분은 매장에서 섞일 수 있으니 주문할 때 다시 확인해 주세요.</p>
      </div>
    </>
  );
}

function Compare({ catalog }: { catalog: Catalog }) {
  return (
    <section>
      <h2 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">같은 사람인데, 순서가 바뀌어요</h2>
      <p className="mt-3 mb-8 max-w-2xl text-mocha">
        우유를 피하고, 아까 아이스 자몽 허니 블랙 티를 마신 사람의 결과예요. AI가 많이 추천한 카페라고 지금 나에게도 맞는 건 아니에요.
      </p>
      <CompareExample catalog={catalog} />
      <div className="mt-6">
        <GenRankSource catalog={catalog} />
      </div>
    </section>
  );
}

// 첫 잔을 바꿔 가며 메뉴판이 얼마나 지워지는지 본다
function ErasedMenu({ catalog }: { catalog: Catalog }) {
  const { drinks } = catalog;
  const cups = lattes(catalog)
    .map((r) => ({ ...r, left: countLeft(r.drink, drinks, DAY_GOAL) }))
    .sort((a, b) => a.left - b.left);
  const [id, setId] = useState(cups[0]?.drink.id);
  const first = drinks.find((d) => d.id === id) ?? null;
  const few = cups[0];
  const many = cups.at(-1);
  return (
    <section>
      <h2 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">라떼 한 잔이 메뉴판을 이만큼 지워요</h2>
      {few && many && few.left < many.left && (
        <p className="mt-3 max-w-2xl text-lg">
          {many.brand.name} 카페라떼를 마시면 {drinks.length}개 중 <strong>{many.left}개</strong>, {few.brand.name} 카페라떼를 마시면{" "}
          <strong>{few.left}개</strong>가 남아요. 메뉴판에서 내가 마신 음료를 눌러 보세요.
        </p>
      )}
      <div className="mt-8">
        <AfterCup catalog={catalog} first={first} onPick={(d) => setId(d.id)} />
      </div>
      <div className="mt-5 space-y-1">
        <AfterNote catalog={catalog} />
        <GenRankSource catalog={catalog} />
      </div>
    </section>
  );
}
