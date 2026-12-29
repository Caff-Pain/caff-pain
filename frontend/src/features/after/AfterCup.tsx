import { Button } from "../../components/ui/Button";
import type { Catalog, Drink } from "../catalog/types";
import { useNavigate } from "react-router";
import { addDrink } from "../log/dayLog";
import { countLeft, DAY_GOAL, type Goal } from "./after";
import { MenuBoard } from "./MenuBoard";
import { ShareButton } from "./ShareButton";

// 메뉴판과 그다음에 할 일
export function AfterCup({
  catalog,
  first,
  goal = DAY_GOAL,
  onPick,
}: {
  catalog: Catalog;
  first: Drink | null;
  goal?: Goal;
  onPick: (drink: Drink) => void;
}) {
  const navigate = useNavigate();
  const brand = catalog.brands.find((b) => b.id === first?.brandId);
  return (
    <>
      <MenuBoard catalog={catalog} first={first} goal={goal} onPick={onPick} />
      {first && brand && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="accent" className="w-full sm:w-auto" onClick={() => {
              addDrink(first.id);
              void navigate("/");
            }}>
            이걸 마셨어요, 다음 잔 고르기
          </Button>
          <ShareButton
            className="w-full sm:w-auto"
            path={`/after/${first.id}`}
            text={`${brand.name} ${first.name} 한 잔을 마시면 카페 음료 ${catalog.drinks.length}개 중 ${countLeft(first, catalog.drinks, DAY_GOAL)}개가 남아요.`}
          />
        </div>
      )}
    </>
  );
}

// 계산에 쓴 기준. 숫자 옆에 늘 함께 둔다
export function AfterNote({ catalog, goal = DAY_GOAL }: { catalog: Catalog; goal?: Goal }) {
  return (
    <p className="text-sm text-mocha">
      하루 목표를 당류 {goal.sugarG} g, 카페인 {goal.caffeineMg} mg으로 정한 예시예요. {catalog.brands.length}개 카페의 메뉴 전체가 아니라 공식 메뉴에서 옮긴{" "}
      {catalog.drinks.length}개로 계산했고, 카페마다 컵 크기가 달라요. 알레르기는 이 계산에 들어 있지 않아요.
    </p>
  );
}
