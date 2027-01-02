import type { Drink } from "../catalog/types";
import type { Suggestion } from "./suggest";

// 오늘 마신 음료를 한 번에 넣는 자리. 처음 온 사람은 예시 컵이 내 컵으로 바뀌고, 다시 온 사람은 자주 마신 음료가 먼저 나온다
export function Starter({ example, choices, onDrink, onFind }: {
  example: Drink | null;
  choices: Omit<Suggestion, "times">[];
  onDrink: (drink: Drink) => void;
  onFind: () => void;
}) {
  return (
    <div className="starter">
      {example && (
        <>
          <p className="starter-tag">{example.name} 한 잔을 마셨다면</p>
          <h1>오늘 마신 카페인과 당류를 세어서 다음 카페 음료를 골라 드려요</h1>
        </>
      )}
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
