import { NoResult } from "./NoResult";
import type { Suggestion } from "./suggest";

// 권하는 음료 다섯 잔. 누르면 부어 보는 창이 뜬다
export function SuggestList({ list, onPick }: { list: Suggestion[]; onPick: (s: Suggestion) => void }) {
  if (!list.length) {
    return (
      <div className="py-4">
        <NoResult />
      </div>
    );
  }
  return (
    <ol className="picks">
      {list.map((s, i) => (
        <li key={s.drink.id} className="pick-row">
          <button type="button" onClick={() => onPick(s)} className="pick press">
            <span className="pick-no" aria-hidden="true">
              {i + 1}
            </span>
            <span className="min-w-0">
              <b>
                {s.drink.name} <span>({s.drink.sizeMl} mL)</span>
              </b>
              <small>
                {s.brand.name}
                {s.times > 0 && `, 7일 동안 ${s.times}번 마심`}
              </small>
            </span>
          </button>
          {s.brand.url && (
            <a href={s.brand.url} className="pick-source" aria-label={`AI 답변 ${s.brand.answers}개에 나온 ${s.brand.name}, GenRank.com에서 보기`}>
              AI 답변 {s.brand.answers}개<span>GenRank.com</span>
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}
