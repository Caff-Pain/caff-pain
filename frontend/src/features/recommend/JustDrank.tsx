import { useEffect, useRef } from "react";
import { Button } from "../../components/ui/Button";
import type { Drink } from "../catalog/types";
import type { Remaining } from "./recommend";

function leftText({ sugarG, caffeineMg }: Remaining): string {
  const say = (name: string, left: number, unit: string) =>
    left < 0 ? `${name} ${-left} ${unit} 넘음` : `${name} ${left} ${unit} 남음`;
  const parts = [sugarG !== null && say("당류", sugarG, "g"), caffeineMg !== null && say("카페인", caffeineMg, "mg")].filter(Boolean);
  return parts.length ? `오늘 ${parts.join(", ")}.` : "";
}

// 방금 기록한 음료와 달라진 남은 양. 잘못 눌렀으면 되돌린다
export function JustDrank({ drink, remaining, onUndo }: { drink: Drink | null; remaining: Remaining; onUndo: () => void }) {
  // 버튼은 결과 아래에 있어서, 바뀐 결과가 보이는 곳으로 올려 준다
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (drink) box.current?.scrollIntoView({ block: "start" });
  }, [drink, remaining.sugarG, remaining.caffeineMg]);

  return (
    <div ref={box} role="status" className="scroll-mt-4">
      {drink && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 rounded bg-butter px-4 py-2">
          <p>
            <strong>{drink.name}</strong>, 기록했어요. {leftText(remaining)} 아래는 그다음 한 잔이에요.
          </p>
          <Button variant="quiet" className="min-h-11! px-0!" onClick={onUndo}>
            되돌리기
          </Button>
        </div>
      )}
    </div>
  );
}
