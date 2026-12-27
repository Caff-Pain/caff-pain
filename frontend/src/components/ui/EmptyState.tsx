import type { ReactNode } from "react";

// 보여 줄 결과가 없을 때. 까닭을 알리고 다음에 할 일을 함께 놓는다
export function EmptyState({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div role="status" className="rounded bg-apricot px-5 py-5">
      <p className="text-lg font-bold">{title}</p>
      <div className="mt-1 max-w-prose">{children}</div>
      {actions && <div className="mt-4 flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
