import type { ReactNode } from "react";
import { Cup } from "./Cup";

// 컵으로 만든 배너. 홈 맨 위에 쓰고, 컵의 아래쪽은 물결에 잠긴다
export function Banner({ children }: { children?: ReactNode }) {
  return (
    <div className="wave-edge overflow-hidden bg-honey">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-6 px-5 sm:px-8">
        <div className="pt-12 pb-20 sm:pt-16 sm:pb-24">{children}</div>
        <div className="hidden shrink-0 items-end gap-2 md:flex" aria-hidden="true">
          <Cup body="#6b4636" className="-mb-4 w-24" />
          <Cup body="#24130e" className="-mb-7 w-44" />
          <Cup body="#fff1c9" className="-mb-4 w-24" />
        </div>
      </div>
    </div>
  );
}
