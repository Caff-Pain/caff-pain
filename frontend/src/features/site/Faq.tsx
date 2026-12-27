// 누르면 답이 펼쳐지는 질문 목록
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div>
      {items.map((item) => (
        <details key={item.q} className="group border-b border-line">
          <summary className="flex min-h-13 list-none items-center justify-between gap-4 py-2 font-medium group-open:font-bold [&::-webkit-details-marker]:hidden">
            {item.q}
            <svg
              viewBox="0 0 24 24"
              className="size-5 shrink-0 text-mocha transition-transform duration-200 ease-out group-open:rotate-180"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M5 9l7 7 7-7" />
            </svg>
          </summary>
          <p className="max-w-2xl pb-5 text-mocha">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
