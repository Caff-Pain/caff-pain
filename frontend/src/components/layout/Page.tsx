import type { ReactNode } from "react";
import { usePageTitle } from "../../lib/usePageTitle";

// 안내 페이지의 공통 틀
export function Page({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  usePageTitle(title);
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
      <header className="mb-8 border-b border-espresso pb-5">
        <h1 className="text-3xl font-bold">{title}</h1>
        {lead && <p className="mt-2 text-mocha">{lead}</p>}
      </header>
      {children}
    </div>
  );
}
