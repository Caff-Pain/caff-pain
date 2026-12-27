import type { ReactNode } from "react";

// 홈의 첫 화면. 휴대폰에서는 한 화면을 꽉 채우고, 컴퓨터에서는 아래쪽 끝이 물결 모양이다
export function Banner({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100svh-4rem-1px)] bg-honey md:wave-edge md:block md:min-h-0 md:overflow-hidden">
      <div className="mx-auto flex w-full max-w-5xl flex-col px-5 pt-5 pb-4 sm:px-8 md:pt-14 md:pb-24">{children}</div>
    </div>
  );
}
