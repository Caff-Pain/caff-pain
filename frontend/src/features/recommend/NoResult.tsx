import { ButtonLink } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";

// 추천할 음료가 하나도 없을 때. 까닭과 다음에 할 일을 알려 준다
export function NoResult() {
  return (
    <EmptyState
      title="피할 성분을 빼고 나니 남은 음료가 없어요"
      actions={
        <>
          <ButtonLink to="/brands">카페별 음료 보기</ButtonLink>
          <ButtonLink to="/app/settings" variant="outline">
            피할 성분 바꾸기
          </ButtonLink>
        </>
      }
    >
      물이나 무가당 차를 고르고, 성분은 매장에 확인해 주세요. 피할 성분은 설정에서 바꿀 수 있어요.
    </EmptyState>
  );
}
