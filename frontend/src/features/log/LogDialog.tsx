import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { Done, Modal } from "../../components/ui/Modal";
import { useClosing } from "../../lib/useClosing";
import { DrinkFacts } from "../catalog/DrinkFacts";
import { DrinkFinder } from "../catalog/DrinkFinder";
import { amount } from "../catalog/format";
import type { Catalog, Drink } from "../catalog/types";
import type { Allergen } from "../profile/types";
import type { Entry } from "./dayLog";
import { clock } from "./LogPage";

type View = { at: "detail" } | { at: "find" } | { at: "replace"; to: Drink } | { at: "remove" } | { at: "done"; said: string };

// 기록 하나를 자세히 보고, 다른 음료로 고치거나 지운다
export function LogDialog({ catalog, entry, drink, avoid, onReplace, onRemove, onClose }: {
  catalog: Catalog;
  entry: Entry;
  drink: Drink;
  avoid: Allergen[];
  onReplace: (drink: Drink) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<View>({ at: "detail" });
  const brandOf = (d: Drink) => catalog.brands.find((b) => b.id === d.brandId)!;
  useClosing(view.at === "done", () => {
    // 안내를 다 보여 준 다음에 목록을 바꿔야 창이 먼저 사라지지 않는다
    if (after) after();
    onClose();
  });
  const [after, setAfter] = useState<(() => void) | null>(null);
  const finish = (said: string, change: () => void) => {
    setAfter(() => change);
    setView({ at: "done", said });
  };
  const close = () => {
    if (view.at === "done") after?.();
    onClose();
  };

  if (view.at === "find") {
    return (
      <Modal key="find" label="기록 수정" wide onClose={onClose}>
        <DrinkFinder catalog={catalog} title="어떤 음료로 바꿀까요?" onPick={(to) => setView({ at: "replace", to })} />
      </Modal>
    );
  }
  if (view.at !== "detail") {
    return (
      <Modal key="ask" label="확인" onClose={close}>
        <div className="px-6 pt-12 pb-7 text-center" role="status">
          {view.at === "done" && <Done>{view.said}</Done>}
          {view.at === "replace" && (
            <>
              <p className="text-mocha">{brandOf(view.to).name}</p>
              <p className="text-xl font-bold">{view.to.name}</p>
              <p className="mt-2 text-lg">이 음료로 바꿀까요?</p>
              <Answer onYes={() => finish("수정했어요.", () => onReplace(view.to))} onNo={() => setView({ at: "find" })} />
            </>
          )}
          {view.at === "remove" && (
            <>
              <p className="text-xl font-bold">{drink.name}</p>
              <p className="mt-2 text-lg">이 기록을 삭제할까요?</p>
              <Answer onYes={() => finish("삭제했어요.", onRemove)} onNo={() => setView({ at: "detail" })} />
            </>
          )}
        </div>
      </Modal>
    );
  }
  return (
    <Modal key="detail" label={drink.name} wide onClose={onClose}>
      <div className="window-body">
        <div className="log-cup">
          <DrinkIcon name={drink.name} temp={drink.temp} className="h-28 md:h-64" />
        </div>
        <div className="pour-info md:pr-8">
          <p className="text-sm text-mocha">{brandOf(drink).name}</p>
          <h2 className="text-xl leading-tight font-extrabold md:text-2xl">{drink.name}</h2>
          <p className="mt-1">{clock(entry.at)}</p>
          <dl className="mt-3 grid grid-cols-2 border-y border-espresso py-3">
            <div>
              <dt className="text-sm">카페인</dt>
              <dd className="text-xl font-extrabold tabular-nums">{amount(drink.caffeineMg, "mg")}</dd>
            </div>
            <div className="border-l border-line pl-4">
              <dt className="text-sm">당류</dt>
              <dd className="text-xl font-extrabold tabular-nums">{amount(drink.sugarG, "g")}</dd>
            </div>
          </dl>
          <DrinkFacts drink={drink} brand={brandOf(drink)} aiTotal={catalog.aiTotal} avoid={avoid} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button onClick={() => setView({ at: "find" })}>수정</Button>
            <Button variant="outline" onClick={() => setView({ at: "remove" })}>
              삭제
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Answer({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-2">
      <Button onClick={onYes}>예</Button>
      <Button variant="outline" onClick={onNo}>
        아니오
      </Button>
    </div>
  );
}
