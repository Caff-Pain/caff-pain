import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Done, Modal } from "../../components/ui/Modal";
import { useClosing } from "../../lib/useClosing";
import type { Goal } from "../after/after";
import { DrinkFacts } from "../catalog/DrinkFacts";
import type { Catalog, Drink } from "../catalog/types";
import { fill } from "../cup/fill";
import { TodayCup } from "../cup/TodayCup";
import type { Allergen } from "../profile/types";
import { OldNote, OrderCard } from "./OrderCard";

// 음료를 누르면 뜨는 창. 부으면 어디까지 차는지 점선으로 보여 주고, 추가하면 컵에 붓는다
export function PourDialog({ catalog, drink, had, goal, avoid, onAdd, onClose }: {
  catalog: Catalog;
  drink: Drink;
  had: Drink[];
  goal: Goal;
  avoid: Allergen[];
  onAdd: () => void;
  onClose: () => void;
}) {
  // 추가한 뒤에도 "붓기 전"과 "부은 뒤"를 견줄 수 있게 처음 값을 잡아 둔다
  const [before] = useState(had);
  const [done, setDone] = useState(false);
  const [byTap, setByTap] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const brand = catalog.brands.find((b) => b.id === drink.brandId)!;
  const now = fill(before, goal);
  const after = fill([...before, drink], goal);
  // 컴퓨터에서는 1초 뒤에 저절로 닫히고, 휴대폰에서는 눌러서 닫는다
  useClosing(done && !byTap, onClose);

  const add = (tap: boolean) => {
    if (done) return;
    setByTap(tap);
    setDone(true);
    onAdd();
    // 넘치면 손에도 알린다. 진동이 없는 기기에서는 아무 일도 없다
    if (after.over.length) navigator.vibrate?.([60, 40, 120]);
  };

  return (
    <Modal label={`${brand.name} ${drink.name}`} wide onClose={onClose}>
      <div className="window-body">
        <TodayCup fill={done ? after : now} next={done ? null : after} last={done ? drink : (before.at(-1) ?? null)} goal={goal} canAsk={false} className="pour-cup" />
        <div className="pour-info">
          <p className="text-sm text-mocha">{brand.name}</p>
          <h2 className="text-xl leading-tight font-extrabold md:text-2xl">{drink.name}</h2>
          {after.over.length > 0 ? (
            <p className="mt-1 font-bold text-rust">하루 목표를 {after.over.join(", ")} 넘어요</p>
          ) : (
            <p className="mt-1">하루 목표 안에 들어와요</p>
          )}
          {(drink.sugarG === null || drink.caffeineMg === null) && (
            <p className="mt-1 text-sm">{drink.sugarG === null ? "당류" : "카페인"} 수치를 공개하지 않은 음료라 그만큼 빠져 있어요.</p>
          )}
          <DrinkFacts drink={drink} brand={brand} aiTotal={catalog.aiTotal} avoid={avoid} />
          <OldNote checkedAt={drink.checkedAt} />
          <Button variant="quiet" className="mt-1 min-h-11! px-0!" onClick={() => setOrdering(true)}>
            주문할 때 보여 주기
          </Button>
        </div>
      </div>
      <p role="status" className="sr-only">
        {done && `${drink.name}, 오늘 마신 음료에 반영했어요.`}
      </p>
      <div className="window-foot phone-only">
        {done ? (
          <button type="button" className="window-bar bg-butter press" onClick={onClose}>
            <Done>반영 완료</Done>
          </button>
        ) : (
          <button type="button" className="window-bar bg-espresso text-white press" onClick={() => add(true)}>
            추가
          </button>
        )}
      </div>
      <div className="window-foot window-ask pc-only">
        <p className="text-lg font-bold">추가할까요?</p>
        {done ? (
          <Done>반영 완료</Done>
        ) : (
          <div className="flex gap-2">
            <Button className="min-w-24" onClick={() => add(false)}>
              예
            </Button>
            <Button variant="outline" className="min-w-24" onClick={onClose}>
              아니오
            </Button>
          </div>
        )}
      </div>
      {ordering && <OrderCard brand={brand} drink={drink} allergies={avoid} onClose={() => setOrdering(false)} />}
    </Modal>
  );
}
