import { useId, useState } from "react";
import { Button } from "../../components/ui/Button";

const MAX = 6000;

// 내가 받은 AI 답변을 붙여 넣는 칸. 글은 서버로 보내지 않고 이 화면에서만 읽는다
export function PasteAnswer({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  return (
    <details className="paste" open={!!value || undefined}>
      <summary>내가 받은 AI 답변에도 적어 보기</summary>
      <label htmlFor={id}>ChatGPT나 네이버에 카페를 물어본 답변을 붙여 넣어 주세요. 이 글은 서버로 보내지 않아요.</label>
      <textarea
        id={id}
        rows={5}
        maxLength={MAX}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="예: 메가커피 아이스 아메리카노나 스타벅스 콜드 브루를 추천해요."
      />
      <div className="paste-go">
        <Button className="min-h-11!" disabled={!draft.trim()} onClick={() => onChange(draft)}>
          카페인 적기
        </Button>
        {value && (
          <Button
            variant="outline"
            className="min-h-11!"
            onClick={() => {
              setDraft("");
              onChange("");
            }}
          >
            예시로 돌아가기
          </Button>
        )}
      </div>
    </details>
  );
}
