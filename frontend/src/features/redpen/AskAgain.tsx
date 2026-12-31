import { useState } from "react";
import { Button } from "../../components/ui/Button";

// 다음에는 AI가 카페인을 빠뜨리지 않게, 내 컵에 남은 양을 넣은 질문을 복사해 준다
export function AskAgain({ left }: { left: { caffeineMg: number; sugarG: number } }) {
  const [said, setSaid] = useState("");
  const question = `카페에서 마실 음료를 추천해 줘. 오늘 남은 양은 카페인 ${left.caffeineMg} mg, 당류 ${left.sugarG} g이야. 음료마다 용량, 카페인과 당류의 양, 그 숫자를 확인한 곳을 함께 적어 줘. 모르면 모른다고 해 줘.`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(question);
      setSaid("복사했어요. 쓰던 AI에 붙여 넣어 주세요.");
    } catch {
      setSaid(question);
    }
  };
  return (
    <>
      <Button variant="outline" className="min-h-11! text-sm" onClick={() => void copy()}>
        AI에게 다시 물을 말 복사
      </Button>
      <p role="status" className="w-full empty:hidden">
        {said}
      </p>
    </>
  );
}
