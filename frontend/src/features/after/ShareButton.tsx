import { useState } from "react";
import { Button } from "../../components/ui/Button";

// 휴대폰에서는 공유 창을 열고, 없으면 주소를 복사한다
export function ShareButton({ path, text, className }: { path: string; text: string; className?: string }) {
  const [said, setSaid] = useState("");

  const share = async () => {
    const url = window.location.origin + path;
    setSaid("");
    if (navigator.share) {
      try {
        await navigator.share({ text, url });
        return;
      } catch (e) {
        // 공유 창을 닫은 것은 오류가 아니다
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setSaid("결과와 주소를 복사했어요.");
    } catch {
      setSaid(`이 주소를 복사해 주세요: ${url}`);
    }
  };

  return (
    <>
      <Button variant="outline" className={className} onClick={() => void share()}>
        이 결과 공유하기
      </Button>
      <span role="status" className="text-mocha empty:absolute">
        {said}
      </span>
    </>
  );
}
