import type { ReactNode } from "react";
import { Cup } from "./Cup";
import { Logo } from "./Logo";

// 로고와 컵으로 만든 배너. 홈 맨 위에 쓴다
export function Banner({ children }: { children?: ReactNode }) {
  return (
    <div className="overflow-hidden bg-honey">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-6 px-5 sm:px-8">
        <div className="py-12 sm:py-16">
          <Logo className="h-12 text-espresso sm:h-16" />
          {children}
        </div>
        <div className="hidden shrink-0 items-end gap-2 md:flex" aria-hidden="true">
          <Cup body="#6b4636" className="-mb-5 w-24" />
          <Cup body="#24130e" className="-mb-7 w-44" />
          <Cup body="#ffffff" className="-mb-5 w-24" />
        </div>
      </div>
    </div>
  );
}
