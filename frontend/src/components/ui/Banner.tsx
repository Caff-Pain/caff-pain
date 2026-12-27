import type { ReactNode } from "react";

// 홈 맨 위의 배너. 아래쪽 끝이 물결 모양이다
export function Banner({ children }: { children?: ReactNode }) {
  return (
    <div className="wave-edge overflow-hidden bg-honey">
      <div className="mx-auto max-w-5xl px-5 pt-7 pb-16 sm:px-8 sm:pt-14 sm:pb-24">{children}</div>
    </div>
  );
}
