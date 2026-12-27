import { type ReactNode, useEffect, useRef } from "react";
import { Button } from "../../components/ui/Button";
import type { Drink } from "../catalog/types";

// 선택창과 결과가 나란히 놓이는 너비
export const isWide = () => window.matchMedia("(min-width: 64rem)").matches;

export function moveTo(target: Element | null) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
}

// 오늘 마신 음료(children)와 그다음에 할 일. 음료를 넣으면 이 자리로 옮겨서 무엇이 달라졌는지 보여 준다
export function JustDrank({
  drink,
  count,
  applied,
  onNext,
  onMore,
  onUndo,
  children,
}: {
  drink: Drink | null;
  // 오늘 마신 잔 수. 같은 음료를 또 넣어도 바뀐 것을 안다
  count: number;
  applied: boolean;
  onNext: () => void;
  onMore: () => void;
  onUndo: () => void;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (drink) moveTo(box.current);
  }, [drink, count]);

  return (
    <div ref={box}>
      {children}
      <p role="status" className="sr-only">
        {drink && `${drink.name}, 오늘 마신 음료에 넣었어요.`}
      </p>
      {drink && (
        <div className="mt-3 animate-rise">
          <Button variant="accent" className="min-h-14 w-full text-lg" onClick={onNext}>
            {applied ? "그다음 한 잔 보기" : "이만큼 빼고 다음 잔 보기"}
          </Button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="outline" className="px-1!" onClick={onMore}>
              한 잔 더 넣기
            </Button>
            <Button variant="outline" className="px-1!" onClick={onUndo}>
              되돌리기
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
