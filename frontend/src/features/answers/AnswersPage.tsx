import { Page } from "../../components/layout/Page";
import { ButtonLink } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { Slides } from "../../components/ui/Slides";
import { AfterNote } from "../after/AfterCup";
import { WithCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import { AnswerDots, AnswerNote } from "./AnswerDots";
import { ByAi } from "./ByAi";
import { AmountGap } from "./AmountGap";
import { gapOf, headline } from "./words";

// AI 답변 원문에서 빠진 말을 찾는다
export function AnswersPage() {
  return (
    <WithCatalog>
      {(catalog) => {
        const check = catalog.answers;
        return (
          <Page
            title={check?.ais.length ? headline(check) : "AI가 안 한 말"}
            lead="AI에게 카페를 물었을 때 실제로 돌아온 답변을 읽고, 두 번째 잔을 고를 때 필요한 말이 있는지 세었어요."
          >
            <div className="mb-10">
              <Slides
                label="AI가 안 한 말"
                slides={[
                  ...(check && gapOf(check) ? [{ id: "gap", title: "찾은 사실", content: <AmountGap catalog={catalog} /> }] : []),
                  {
                    id: "words",
                    title: "이번 주 답변",
                    content: check?.ais.length ? (
                      <>
                        <AnswerDots check={check} />
                        <div className="mt-5">
                          <AnswerNote check={check} />
                        </div>
                      </>
                    ) : (
                      <EmptyState title="이번 주 AI 답변을 아직 받지 못했어요" actions={<ButtonLink to="/after">한 잔이 지운 메뉴 보기</ButtonLink>}>
                        답변을 받으면 이 자리에 보여 드려요. 음료 추천은 그대로 쓸 수 있어요.
                      </EmptyState>
                    ),
                  },
                  {
                    id: "mine",
                    title: "내가 쓰는 AI",
                    content: (
                      <>
                        <ByAi catalog={catalog} />
                        <div className="mt-5 space-y-1">
                          <AfterNote catalog={catalog} />
                          <GenRankSource catalog={catalog} />
                        </div>
                      </>
                    ),
                  },
                ]}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-honey px-6 py-6 sm:px-8">
              <p className="text-xl font-bold">AI가 안 한 말은 여기서 채워요</p>
              <ButtonLink to="/">아까 마신 음료 고르기</ButtonLink>
            </div>
          </Page>
        );
      }}
    </WithCatalog>
  );
}
