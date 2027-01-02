import { mapUrl } from "../catalog/format";
import type { Suggestion } from "./suggest";

// 지금 마시기 좋은 한 잔. 아무것도 누르지 않아도 첫 화면에서 바로 주문할 수 있다
export function NextOne({ best, label, onOrder }: { best: Suggestion | undefined; label: string; onOrder: (s: Suggestion) => void }) {
  if (!best) return <p className="next-one next-none">오늘은 목표가 다 찼어요. 물이나 무가당 차를 골라 주세요.</p>;
  return (
    <div className="next-one">
      <p aria-live="polite">
        <span>
          {label}, {best.brand.name}
        </span>
        <b>{best.drink.name}</b>
      </p>
      <div>
        <button type="button" className="press" onClick={() => onOrder(best)}>
          주문 화면 열기
        </button>
        <a href={mapUrl(best.brand.name)} className="press">
          가까운 매장 찾기
        </a>
      </div>
    </div>
  );
}
