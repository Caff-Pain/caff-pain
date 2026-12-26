import { type ReactNode, useEffect, useState } from "react";
import { Banner } from "../../components/ui/Banner";
import { Notice } from "../../components/ui/Notice";
import { SITE } from "../../lib/site";
import { usePageTitle } from "../../lib/usePageTitle";
import { WithCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import { MenuExample, ReceiptExample, ResultExample } from "../recommend/Examples";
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
        <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-6xl">{SITE.service}</h1>
        <p className="mt-4 text-xl leading-snug font-bold sm:text-2xl">
          아까 마신 음료까지 세어서
          <br />
          다음 한 잔을 골라 드려요
        </p>
        <p className="mt-3 max-w-xl">
          카페에서 두 번째 잔을 고를 때, AI가 추천한 카페의 음료를 남은 당류와 카페인, 피할 성분으로 걸러요.
        </p>
        <QuickStart />
      </Banner>

      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <WithCatalog>
          {(catalog) => (
            <>
              <Row
                title="아까 마신 음료를 빼요"
                text="하루 목표에서 오늘 마신 음료의 당류와 카페인을 빼고, 얼마나 남았는지 알려 드려요."
              >
                <ReceiptExample catalog={catalog} />
              </Row>
              <Row
                title="안 맞는 음료를 지워요"
                text="남은 양을 넘거나, 피해야 할 알레르기 성분이 있거나, 성분을 확인할 수 없는 음료는 빼요."
              >
                <MenuExample catalog={catalog} />
              </Row>
              <Row
                title="남은 음료에서 골라 드려요"
                text={`AI ${catalog.aiTotal}곳이 추천한 카페 가운데 조건이 가장 많이 맞는 음료를 먼저 보여 드려요.`}
                note={<GenRankSource catalog={catalog} />}
              >
                <ResultExample catalog={catalog} />
              </Row>
              <p className="border-t border-line py-6 text-sm text-mocha">
                우유를 피하고 하루 당류 50 g, 카페인 200 mg을 목표로 하는 사람의 예시예요. 알레르기 성분은 매장에서 섞일 수 있으니
                주문할 때 다시 확인해 주세요.
              </p>
            </>
          )}
        </WithCatalog>
      </div>
    </>
  );
}

// 왼쪽에 설명, 오른쪽에 예시 화면
function Row({ title, text, note, children }: { title: string; text: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid items-center gap-6 border-t border-line py-12 first:border-0 md:grid-cols-[1fr_1.5fr] md:gap-14 md:py-16">
      <div>
        <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
        <p className="mt-3 text-mocha">{text}</p>
        {note && <div className="mt-3">{note}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}
