import type { Drink } from "../catalog/types";
import type { Suggestion } from "./suggest";

// 아직 기록이 없는 사람에게 컵 아래에서 보여 주는 자리. 음료를 하나 누르면 예시 대신 내 컵이 된다
export function Starter({ example, choices, onDrink, onFind }: {
  example: Drink;
  choices: Omit<Suggestion, "times">[];
  onDrink: (drink: Drink) => void;
  onFind: () => void;
}) {
  return (
    <div className="starter">
      <p className="starter-tag">예시: {example.name} 한 잔을 마셨을 때</p>
      <h1>오늘 마신 카페인과 당류를 세어서 다음 카페 음료를 골라 드려요</h1>
      <div role="group" aria-label="아까 뭐 마셨어요?">
        <p aria-hidden="true">아까 뭐 마셨어요?</p>
        <div className="starter-drinks">
          {choices.map(({ drink, brand }) => (
            <button key={drink.id} type="button" className="press" onClick={() => onDrink(drink)}>
              {drink.name}
              <small>{brand.name}</small>
            </button>
          ))}
          <button type="button" className="press" onClick={onFind}>
            다른 음료
            <small>검색하기</small>
          </button>
        </div>
      </div>
    </div>
  );
}
