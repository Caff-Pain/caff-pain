import { useEffect, useRef } from "react";
import { Button } from "../../components/ui/Button";
import type { Drink } from "../catalog/types";
import type { Remaining } from "./recommend";

// 선택창과 결과가 나란히 놓이는 너비
export const isWide = () => window.matchMedia("(min-width: 64rem)").matches;

function leftText({ sugarG, caffeineMg }: Remaining): string {
  const say = (name: string, left: number, unit: string) =>
    left < 0 ? `${name} ${-left} ${unit} 넘음` : `${name} ${left} ${unit} 남음`;
  const parts = [sugarG !== null && say("당류", sugarG, "g"), caffeineMg !== null && say("카페인", caffeineMg, "mg")].filter(Boolean);
  return parts.length ? `오늘 ${parts.join(", ")}.` : "";
}

// 방금 넣은 음료와 달라진 남은 양, 그다음에 할 일. 잘못 눌렀으면 되돌린다
export function JustDrank({
  drink,
  count,
  remaining,
  applied,
  onMore,
  onUndo,
}: {
  drink: Drink | null;
  // 오늘 마신 잔 수. 같은 음료를 또 넣어도 바뀐 것을 안다
  count: number;
  remaining: Remaining;
  applied: boolean;
  onMore: () => void;
  onUndo: () => void;
}) {
  // 음료를 넣으면 선택창이 접히거나 결과가 바뀌므로, 무엇이 달라졌는지 보이는 곳으로 옮겨 준다
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!drink) return;
    // 넓은 화면에서는 오늘 마신 음료와 결과가 함께 보이는 위치로 간다
    const target = isWide() ? box.current?.closest("section")?.parentElement : box.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  }, [drink, count]);

  return (
    <div ref={box} role="status">
      {drink && (
        <div className="mt-6 mb-3 animate-rise rounded bg-butter px-4 pt-3 pb-1">
          <p>
            <strong>{drink.name}</strong>, 넣었어요. {leftText(remaining)}{" "}
            {applied ? "아래는 그다음 한 잔이에요." : "아래 버튼을 누르면 이만큼 빼고 다음 잔을 골라요."}
          </p>
          <div className="flex gap-5">
            <Button variant="quiet" className="min-h-11! px-0!" onClick={onMore}>
              한 잔 더 넣기
            </Button>
            <Button variant="quiet" className="min-h-11! px-0!" onClick={onUndo}>
              되돌리기
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
