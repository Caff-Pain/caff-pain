import { ButtonLink } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";

// 권할 음료가 하나도 없을 때. 조건에 안 맞는 음료를 억지로 권하지 않고 다음에 할 일을 알려 준다
export function NoResult() {
  return (
    <EmptyState
      title="오늘 남은 목표 안에 드는 음료가 없어요"
      actions={
        <ButtonLink to="/brands" variant="outline">
          카페별 음료 보기
        </ButtonLink>
      }
    >
      물이나 무가당 차를 골라 주세요. 다른 온도를 보거나 아래에서 검색할 수도 있어요.
    </EmptyState>
  );
}
