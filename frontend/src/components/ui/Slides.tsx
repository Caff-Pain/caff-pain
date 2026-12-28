import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export interface Slide {
  id: string;
  title: string;
  content: ReactNode;
}

const useBrowserLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

// 옆으로 넘겨 보는 화면 묶음. 손가락으로 밀거나, 위의 이름이나 화살표를 누른다
export function Slides({
  label,
  slides,
  index,
  onIndex,
}: {
  label: string;
  slides: Slide[];
  // 주소로 자리를 정하는 화면은 index와 onIndex를 함께 준다
  index?: number;
  onIndex?: (index: number) => void;
}) {
  const [own, setOwn] = useState(0);
  const now = Math.min(index ?? own, slides.length - 1);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  // 버튼으로 넘기는 동안 지나가는 화면을 고른 것으로 세지 않는다
  const going = useRef<number | null>(null);

  const change = (next: number) => {
    if (next === now) return;
    setOwn(next);
    onIndex?.(next);
  };

  // 고른 화면으로 옮긴다. 처음 열 때는 움직이지 않고 바로 그 자리에 둔다
  const opened = useRef(false);
  useBrowserLayout(() => {
    const el = track.current;
    if (!el) return;
    const left = now * el.clientWidth;
    const calm = !opened.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    opened.current = true;
    if (Math.abs(el.scrollLeft - left) < 2) return;
    going.current = now;
    el.scrollTo({ left, behavior: calm ? "instant" : "smooth" });
    // 길게 내려 본 뒤에 넘기면 다음 화면의 처음부터 보이게 한다
    if ((root.current?.getBoundingClientRect().top ?? 0) < 0) root.current?.scrollIntoView({ block: "start", behavior: calm ? "instant" : "smooth" });
  }, [now]);

  // 보이는 화면의 높이에 맞춰, 짧은 화면 아래에 빈자리가 남지 않게 한다
  useEffect(() => {
    const el = track.current;
    const slide = el?.children[now];
    if (!el || !slide) return;
    const watch = new ResizeObserver(() => {
      setHeight(slide.getBoundingClientRect().height);
      if (going.current === null) el.scrollLeft = now * el.clientWidth;
    });
    watch.observe(slide);
    return () => watch.disconnect();
  }, [now]);

  const settle = () => {
    const el = track.current;
    if (!el?.clientWidth) return;
    const at = el.scrollLeft / el.clientWidth;
    const near = Math.round(at);
    if (going.current !== null) {
      if (Math.abs(at - going.current) < 0.02) going.current = null;
      return;
    }
    if (Math.abs(at - near) < 0.35) change(near);
  };

  return (
    <div ref={root} className="scroll-mt-20" role="group" aria-label={label}>
      <div className="flex items-stretch justify-between gap-4 border-b border-line">
        <div role="tablist" aria-label={label} className="flex min-w-0 flex-1 gap-1 sm:gap-5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              id={`${id}-${s.id}-tab`}
              aria-selected={i === now}
              aria-controls={`${id}-${s.id}`}
              onClick={() => change(i)}
              className={`-mb-px min-h-12 flex-1 border-b-3 px-1 pt-[3px] text-[.9375rem] leading-tight press sm:flex-none sm:px-2 sm:text-lg ${i === now ? "border-tangerine font-bold" : "border-transparent text-mocha"}`}
            >
              {s.title}
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 items-center gap-1 md:flex">
          <Arrow label="이전 화면" d="M14 5l-7 7 7 7" disabled={now === 0} onClick={() => change(now - 1)} />
          <Arrow label="다음 화면" d="M10 5l7 7-7 7" disabled={now === slides.length - 1} onClick={() => change(now + 1)} />
        </div>
      </div>
      <div
        ref={track}
        onScroll={settle}
        // 손을 대면 버튼으로 넘기던 움직임을 멈추고 손가락을 따른다
        onPointerDown={() => {
          going.current = null;
        }}
        className="relative flex snap-x snap-mandatory items-start overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ height }}
      >
        {slides.map((s, i) => (
          <div
            key={s.id}
            role="tabpanel"
            id={`${id}-${s.id}`}
            aria-labelledby={`${id}-${s.id}-tab`}
            // 보이지 않는 화면의 버튼으로 초점이 가지 않게 한다
            inert={height !== undefined && i !== now}
            // 옆 화면이 더 길면 틀이 위아래로 밀리므로, 고른 화면의 높이까지만 차지하게 한다
            style={i === now ? undefined : { height }}
            className="w-full shrink-0 snap-start snap-always overflow-clip px-px pt-6 pb-2"
          >
            {s.content}
          </div>
        ))}
      </div>
    </div>
  );
}

function Arrow({ label, d, disabled, onClick }: { label: string; d: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full press hover:bg-butter disabled:opacity-25"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  );
}
