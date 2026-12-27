import { type ReactNode, useEffect, useState } from "react";
import { Banner } from "../../components/ui/Banner";
import { Notice } from "../../components/ui/Notice";
import { SITE } from "../../lib/site";
import { usePageTitle } from "../../lib/usePageTitle";
import { WithCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import { CompareExample, MenuExample, ReceiptExample } from "../recommend/Examples";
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
              <section className="py-14 md:py-20">
                <h2 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">같은 사람인데, 순서가 바뀌어요</h2>
                <p className="mt-3 mb-10 max-w-2xl text-mocha">
                  우유를 피하고, 아까 아이스 자몽 허니 블랙 티를 마신 사람의 결과예요. AI가 많이 추천한 카페라고 지금 나에게도 맞는 건
                  아니에요.
                </p>
                <CompareExample catalog={catalog} />
                <div className="mt-6">
                  <GenRankSource catalog={catalog} />
                </div>
              </section>
              <section className="border-t border-espresso py-14 md:py-20">
                <h2 className="text-2xl font-bold sm:text-3xl">이렇게 골랐어요</h2>
                <ol className="mt-8 grid items-start gap-x-10 gap-y-12 md:grid-cols-[1fr_1.3fr]">
                  <Step title="1. 아까 마신 음료를 빼요" text="하루 목표에서 빼고, 오늘 얼마나 남았는지 봐요.">
                    <ReceiptExample catalog={catalog} />
                  </Step>
                  <Step title="2. 안 맞는 음료를 지워요" text="남은 양을 넘거나 피할 성분이 있으면 빼요. 성분을 확인할 수 없어도 빼요.">
                    <MenuExample catalog={catalog} />
                  </Step>
                </ol>
              </section>
              <p className="border-t border-line py-6 text-sm text-mocha">
                하루 목표를 당류 50 g, 카페인 200 mg으로 정한 예시예요. 알레르기 성분은 매장에서 섞일 수 있으니
                주문할 때 다시 확인해 주세요.
              </p>
            </>
          )}
        </WithCatalog>
      </div>
    </>
  );
}

function Step({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-1 mb-5 text-mocha">{text}</p>
      {children}
    </li>
  );
}
