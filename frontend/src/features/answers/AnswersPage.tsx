import { Page } from "../../components/layout/Page";
import { ButtonLink } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { AfterNote } from "../after/AfterCup";
import { WithCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import { AnswerDots, AnswerNote } from "./AnswerDots";
import { ByAi } from "./ByAi";
import { headline, WORDS } from "./words";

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
            {check?.ais.length ? (
              <>
                <div className="-mt-8 [&>ul]:border-t-0">
                  <AnswerDots check={check} />
                </div>
                <div className="mt-5 mb-14">
                  <AnswerNote check={check} />
                </div>
              </>
            ) : (
              <div className="mb-14">
                <EmptyState title="이번 주 AI 답변을 아직 받지 못했어요" actions={<ButtonLink to="/after">한 잔이 지운 메뉴 보기</ButtonLink>}>
                  답변을 받으면 이 자리에 보여 드려요. 음료 추천은 그대로 쓸 수 있어요.
                </EmptyState>
              </div>
            )}
            <ByAi catalog={catalog} />
            <div className="mt-5 mb-14 space-y-1">
              <AfterNote catalog={catalog} />
              <GenRankSource catalog={catalog} />
            </div>
            {!!check?.ais.length && (
              <section>
                <h2 className="mb-4 text-2xl font-bold">AI마다 세어 본 결과</h2>
                <table className="w-full border-t border-espresso text-left tabular-nums">
                  <thead className="text-sm text-mocha">
                    <tr className="border-b border-line">
                      <th className="py-2 font-medium">AI</th>
                      <th className="py-2 text-right font-medium">답변</th>
                      {WORDS.map((w) => (
                        <th key={w.key} className="py-2 pl-2 text-right font-medium">
                          {w.short}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {check.ais.map((ai) => (
                      <tr key={ai.id} className="border-b border-line">
                        <th className="py-3 font-bold">{ai.name}</th>
                        <td className="py-3 text-right">{ai.answers}</td>
                        {WORDS.map((w) => (
                          <td key={w.key} className={`py-3 text-right ${ai[w.key] ? "font-bold" : "text-rust"}`}>
                            {ai[w.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 bg-honey px-6 py-6 sm:px-8">
              <p className="text-xl font-bold">AI가 안 한 말은 여기서 채워요</p>
              <ButtonLink to="/">아까 마신 음료 고르기</ButtonLink>
            </div>
          </Page>
        );
      }}
    </WithCatalog>
  );
}
