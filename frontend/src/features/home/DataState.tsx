import { Link } from "react-router";
import { Button } from "../../components/ui/Button";
import { useCatalog } from "../catalog/CatalogContext";
import { weeks } from "../catalog/format";

// 첫 화면에 늘 떠 있는 자료 상태. 느린 응답, 빈 결과, API 오류를 여기에서 글로 알리고 다음에 할 일을 준다
export function DataState() {
  const { catalog, error, slow, fresh, retry } = useCatalog();
  const week = catalog && weeks(catalog);

  let title = "저장해 둔 자료로 추천하고 있어요";
  let text = `GenRank.com ${week} 주 측정이에요. 더 새로운 자료가 있으면 바로 바꿔요.`;
  if (error) {
    // API 오류나 20초 시간 초과
    title = "새 자료를 받지 못했어요";
    text = `${error} 그동안은 저장해 둔 ${week} 주 측정 자료로 추천해요.`;
  } else if (slow) {
    // 4초가 넘게 걸리는 응답
    title = "새 자료를 받는 데 오래 걸리고 있어요";
    text = `기다리는 동안 저장해 둔 ${week} 주 측정 자료로 추천해요.`;
  } else if (fresh && !catalog?.answers) {
    // 결과의 일부가 빈 응답
    title = "이번 주 AI 답변은 아직 비어 있어요";
    text = `${week} 주 측정 자료로 추천해요. 답변이 나오면 다시 채워요.`;
  } else if (fresh) {
    title = "새 자료를 받았어요";
    text = `GenRank.com ${week} 주 측정과 카페 공식 수치로 추천하고 있어요.`;
  }

  return (
    <section className="data-state" aria-label="자료 상태" data-bad={!!error || slow || undefined}>
      <div role="status">
        <p>
          <strong>{title}.</strong> {text}
        </p>
        {error && (
          <Button variant="outline" className="min-h-11!" onClick={retry}>
            다시 시도
          </Button>
        )}
      </div>
      <p>
        응답이 4초 넘게 늦거나, 결과가 비었거나, API 오류가 나면 이 자리와 맨 위에서 알려요. <Link to="/states">나오는 안내 모두 보기</Link>
      </p>
    </section>
  );
}
