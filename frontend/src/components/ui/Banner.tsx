import type { ReactNode } from "react";

// 홈의 첫 화면. 휴대폰에서는 한 화면을 꽉 채우고, 컴퓨터에서는 아래쪽 끝이 물결 모양이다
export function Banner({ children }: { children?: ReactNode }) {
  return (
    <div className="first-screen md:wave-edge md:overflow-hidden">
      <div className="first-screen-in">{children}</div>
    </div>
  );
}
