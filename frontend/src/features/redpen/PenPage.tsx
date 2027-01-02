import { useId, useState } from "react";
import { Page } from "../../components/layout/Page";
import { Button, ButtonLink } from "../../components/ui/Button";
import { useAuth } from "../auth/AuthContext";
import { WithCatalog } from "../catalog/CatalogContext";
import { round1 } from "../catalog/format";
import type { Catalog } from "../catalog/types";
import { fill, goalOf } from "../cup/fill";
import { today, useLog } from "../log/dayLog";
import { AskAgain } from "./AskAgain";
import { marksOf, readAnswer } from "./read";
import { RedPen } from "./RedPen";

const MAX = 6000;

// 내가 받은 AI 답변에 카페인을 적는 페이지. 글은 서버로 보내지 않고 이 화면에서만 읽는다
export function PenPage() {
  return <WithCatalog>{(catalog) => <Pen catalog={catalog} />}</WithCatalog>;
}

function Pen({ catalog }: { catalog: Catalog }) {
  const id = useId();
  const { account } = useAuth();
  const goal = goalOf(account?.profile);
  const log = useLog();
  const had = log.of(today()).flatMap((e) => catalog.drinks.find((d) => d.id === e.id) ?? []);
  const used = fill(had, goal);
  // 처음에는 AI가 실제로 한 답변을 예시로 넣어 둔다
  const example = catalog.answers?.sample?.answers[0]?.text.replace(/\*\*/g, "").replace(/ ?\(\[[^\]]*\]\([^)]*\)\)/g, "") ?? "";
  const [text, setText] = useState(example);
  const lines = readAnswer(text, catalog);

  return (
    <Page title="AI 답변에 빠진 카페인 적기" lead="카페를 물어본 AI의 답변을 붙여 넣으면, 음료마다 카페인을 빨간 글씨로 적어 드려요.">
      <div className="pen-page">
        <div>
          <label htmlFor={id}>AI 답변</label>
          <textarea id={id} rows={6} maxLength={MAX} value={text} onChange={(e) => setText(e.target.value)} placeholder="ChatGPT나 네이버에서 받은 답변을 붙여 넣어 주세요" />
          <div className="paste-go">
            <Button className="min-h-11!" onClick={() => setText("")}>
              지우고 새로 붙여 넣기
            </Button>
            {text !== example && (
              <Button variant="outline" className="min-h-11!" onClick={() => setText(example)}>
                예시 보기
              </Button>
            )}
          </div>
          <p className="mt-3 text-sm text-mocha">붙여 넣은 글은 서버로 보내지 않아요.</p>
        </div>
        <div aria-live="polite">
          <h2>카페인을 적은 답변</h2>
          {marksOf(lines).length ? (
            <RedPen lines={lines} catalog={catalog} had={had} goal={goal} />
          ) : (
            <p className="pen-none">
              {text.trim() ? "이 글에는 수치를 확인한 카페 음료가 없어요." : "답변을 붙여 넣으면 여기에 나와요."} {catalog.brands.map((b) => b.name).join(", ")}의 음료를 찾을 수 있어요.
            </p>
          )}
          <div className="paste-go">
            <AskAgain left={{ caffeineMg: Math.max(round1(goal.caffeineMg - used.caffeineMg), 0), sugarG: Math.max(round1(goal.sugarG - used.sugarG), 0) }} />
            <ButtonLink to="/" variant="outline" className="min-h-11! text-sm">
              내 컵에 부어 보기
            </ButtonLink>
          </div>
        </div>
      </div>
    </Page>
  );
}
