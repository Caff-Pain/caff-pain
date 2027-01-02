import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { loadAnswerSets } from "../../api/catalog";
import { errorText } from "../../api/client";
import { Page } from "../../components/layout/Page";
import { ButtonLink } from "../../components/ui/Button";
import { DAY_GOAL } from "../after/after";
import { WithCatalog } from "../catalog/CatalogContext";
import { LoadError, Loading } from "../catalog/DataStates";
import type { AnswerSet, Catalog } from "../catalog/types";
import { marksOf, readAnswer } from "../redpen/read";
import { RedPen } from "../redpen/RedPen";
import { questionTitle } from "./words";

// 질문 하나에 AI마다 낸 답변과, 빠진 카페인. initial은 미리 만든 HTML에 든 답변
export function QuestionPage({ initial }: { initial: AnswerSet | null }) {
  const { slug } = useParams();
  return <WithCatalog>{(catalog) => <Question key={slug} slug={slug ?? ""} catalog={catalog} initial={initial?.slug === slug ? initial : null} />}</WithCatalog>;
}

function Question({ slug, catalog, initial }: { slug: string; catalog: Catalog; initial: AnswerSet | null }) {
  const sample = catalog.answers?.sample;
  const [set, setSet] = useState(initial ?? (sample?.slug === slug ? sample : null));
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (set) return;
    setError(null);
    loadAnswerSets(catalog.ais.map((a) => a.id)).then(
      (sets) => {
        const found = sets.find((s) => s.slug === slug);
        if (found) setSet(found);
        else setMissing(true);
      },
      (e: unknown) => setError(errorText(e)),
    );
  }, [set, slug, tries, catalog.ais]);

  if (!set)
    return (
      <Page title="AI 답변에 빠진 카페인" lead="질문마다 AI가 낸 답변을 읽어요.">
        {error ? (
          <LoadError message={error} onRetry={() => setTries((n) => n + 1)} />
        ) : missing ? (
          <p>
            이번 주에는 이 질문의 답변이 없어요. <Link to="/answers" className="font-bold underline underline-offset-4">다른 AI 답변 보기</Link>
          </p>
        ) : (
          <Loading slow={false} />
        )}
      </Page>
    );

  return (
    <Page title={`“${set.question.text}”`} lead={questionTitle(set, catalog)}>
      <p className="text-sm text-mocha">
        <a href={set.question.url} className="font-bold text-espresso underline underline-offset-4">
          GenRank.com에서 이 질문 보기
        </a>
        , {set.week.replaceAll("-", ".")} 주 측정. 카페나 음료 이름이 나온 문장만 옮겼어요.
      </p>
      {set.answers.map((a) => {
        const lines = readAnswer(a.text, catalog);
        return (
          <section key={a.id} className="pt-7 last-of-type:mb-6">
            <h2 className="text-xl font-extrabold">{a.name}</h2>
            {marksOf(lines).length ? (
              <RedPen lines={lines} catalog={catalog} had={[]} goal={DAY_GOAL} />
            ) : (
              <p className="mt-2 text-mocha">수치를 확인한 다섯 카페의 이름이 나오지 않은 답변이에요.</p>
            )}
          </section>
        );
      })}
      <p className="mb-6 text-sm text-mocha">
        빨간 글씨는 카페 공식 수치이고, 컵은 하루 목표 카페인 {DAY_GOAL.caffeineMg} mg, 당류 {DAY_GOAL.sugarG} g으로 견준 예시예요. AI가 온도를 말하지 않았으면 따뜻한 음료의 수치를 먼저 적었어요.
      </p>
      <div className="flex flex-wrap gap-2">
        <ButtonLink to="/">내 컵에 부어 보기</ButtonLink>
        <ButtonLink to="/pen" variant="outline">
          내 답변에 카페인 적기
        </ButtonLink>
      </div>
    </Page>
  );
}
