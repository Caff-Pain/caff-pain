import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Page } from "../../components/layout/Page";
import { RadioGroup } from "../../components/ui/Choice";
import { Slides } from "../../components/ui/Slides";
import { WithCatalog } from "../catalog/CatalogContext";
import { amount } from "../catalog/format";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog } from "../catalog/types";
import { NotFoundPage } from "../site/InfoPages";
import { AfterCup, AfterNote } from "./AfterCup";
import { countLeft, DAY_GOAL, isKnown } from "./after";
import { Findings } from "./Findings";
import { TopFact } from "./TopFact";

const CAFFEINE = [100, 200, 300, 400].map((n) => ({ value: String(n), label: `${n} mg` }));

// /after 는 아무것도 마시지 않은 메뉴판, /after/음료 는 그 음료를 마신 뒤의 메뉴판
export function AfterPage() {
  const { id } = useParams();
  return <WithCatalog>{(catalog) => <After catalog={catalog} id={id} />}</WithCatalog>;
}

function After({ catalog, id }: { catalog: Catalog; id?: string }) {
  const navigate = useNavigate();
  const [caffeineMg, setCaffeine] = useState(DAY_GOAL.caffeineMg);
  const goal = { ...DAY_GOAL, caffeineMg };
  const first = catalog.drinks.find((d) => d.id === id && isKnown(d)) ?? null;
  const brand = catalog.brands.find((b) => b.id === first?.brandId);
  if (id && (!first || !brand)) return <NotFoundPage />;

  const total = catalog.drinks.length;
  const left = countLeft(first, catalog.drinks, goal);
  return (
    <Page
      title={first ? `${brand?.name} ${first.name} 한 잔을 마시면` : "한 잔이 지운 메뉴"}
      lead={
        first
          ? `당류 ${amount(first.sugarG, "g")}, 카페인 ${amount(first.caffeineMg, "mg")}이 든 음료예요. 하루 목표 안에서 더 마실 수 있는 음료는 ${total}개 중 ${left}개예요.`
          : `마신 음료를 누르면, 그 한 잔 때문에 하루 목표를 넘게 되는 음료를 메뉴판에서 지워요. 지금은 ${total}개 중 ${left}개가 남아 있어요.`
      }
    >
      {!first && <TopFact catalog={catalog} />}
      <Slides
        label="한 잔이 지운 메뉴"
        slides={[
          {
            id: "board",
            title: "메뉴판",
            content: (
              <>
                <div className="mb-6">
                  <p className="mb-2 font-bold">하루 카페인 목표</p>
                  <RadioGroup compact name="caffeine-goal" value={String(caffeineMg)} onChange={(v) => setCaffeine(Number(v))} options={CAFFEINE} />
                </div>
                <AfterCup
                  catalog={catalog}
                  first={first}
                  goal={goal}
                  // 메뉴판을 보던 자리에 그대로 머문다
                  onPick={(d) => void navigate(`/after/${d.id}`, { replace: !!id, state: { keepScroll: true } })}
                />
                <div className="mt-5 space-y-1">
                  <AfterNote catalog={catalog} goal={goal} />
                  <GenRankSource catalog={catalog} />
                </div>
              </>
            ),
          },
          { id: "cafes", title: "카페마다 다른 점", content: <Findings catalog={catalog} goal={goal} /> },
        ]}
      />
    </Page>
  );
}
