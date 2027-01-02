import { useRef } from "react";
import { Button } from "../../components/ui/Button";
import type { Goal } from "../after/after";
import type { Drink } from "../catalog/types";
import { Amounts, CupStatus } from "./CupStatus";
import type { Fill } from "./fill";
import { Glass } from "./Glass";
import { useTilt } from "./useTilt";

// 컵 하나와 그 아래의 양. 휴대폰을 기울이면 컵 속이 출렁인다
export function TodayCup({ fill, next, last, goal, canAsk = true, amounts = true, className = "" }: {
  fill: Fill;
  next?: Fill | null;
  // 마지막에 마신 음료
  last: Drink | null;
  goal: Goal;
  // 아이폰에서 기울기를 켜는 버튼을 보여 줄지
  canAsk?: boolean;
  // 컵 아래에 양을 숫자로 적을지
  amounts?: boolean;
  className?: string;
}) {
  const wake = useRef(() => {});
  const { angle, ask, allow, denied } = useTilt(wake);
  return (
    <div className={`today-cup ${className}`}>
      <CupStatus fill={fill} goal={goal} />
      <div className="today-glass">
        <Glass after={fill} next={next} drink={last} angle={angle} wake={wake} />
        {ask && canAsk && last && (
          <Button variant="outline" className="absolute bottom-[14%] left-1/2 min-h-11! -translate-x-1/2 bg-white! px-4! whitespace-nowrap" onClick={() => void allow()}>
            휴대폰을 기울여 보기
          </Button>
        )}
      </div>
      {amounts && <Amounts fill={fill} next={next} goal={goal} />}
      {denied && (
        <p role="status" className="mt-2 text-center text-sm">
          기울기를 읽지 못했어요. 컵은 그대로 쓸 수 있어요.
        </p>
      )}
    </div>
  );
}
