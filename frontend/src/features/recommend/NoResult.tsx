import { ButtonLink } from "../../components/ui/Button";
import type { Result } from "./types";

// 추천할 음료가 하나도 없을 때. 까닭에 따라 다음에 할 일을 알려 준다
export function NoResult({ excluded }: { excluded: Result[] }) {
  const old = excluded.some((r) => r.checks[2].value === "다시 확인 필요");
  return (
    <div className="rounded bg-apricot px-5 py-5">
      <p className="text-lg font-bold">{old ? "음료 정보를 다시 확인하고 있어요" : "피할 성분을 빼고 나니 남은 음료가 없어요"}</p>
      <p className="mt-1 max-w-prose">
        {old
          ? "공식 메뉴를 확인한 지 14일이 지나 알레르기 성분을 믿고 추천할 수 없어요. 아래 카페별 음료에서 공식 메뉴로 가서 확인해 주세요."
          : "물이나 무가당 차를 고르고, 성분은 매장에 확인해 주세요. 피할 성분은 설정에서 바꿀 수 있어요."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <ButtonLink to="/brands">카페별 음료 보기</ButtonLink>
        {!old && (
          <ButtonLink to="/app/settings" variant="outline">
            피할 성분 바꾸기
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
