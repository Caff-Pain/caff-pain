import { type ReactNode, useEffect, useRef } from "react";

// 화면 가운데에 뜨는 창. 그리면 열리고, X나 Esc를 누르면 onClose를 부른다
export function Modal({ label, wide = false, onClose, children }: {
  label: string;
  // 컴퓨터에서 두 칸으로 나눠 쓰는 창
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    // 닫히면 열기 전에 누른 곳으로 초점을 돌려준다
    const before = document.activeElement;
    if (el && !el.open) el.showModal();
    return () => {
      if (before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog ref={dialog} aria-label={label} onClose={onClose} className={`modal window ${wide ? "window-wide" : ""}`}>
      <button type="button" aria-label="닫기" onClick={() => dialog.current?.close()} className="window-close press">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
      {children}
    </dialog>
  );
}

// 다 됐다는 표시
export function Done({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold">
      <svg viewBox="0 0 24 24" className="size-7 animate-stamp" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#1f7a4d" />
        <path d="M7 12.500l3.500 3.500L17 9" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </span>
  );
}
