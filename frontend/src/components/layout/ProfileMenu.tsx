import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useAuth } from "../../features/auth/AuthContext";
import { healthSummary } from "../../features/profile/rules";
import type { Account } from "../../features/profile/types";
import { Button, ButtonLink } from "../ui/Button";

const amount = (value: number | null, unit: string) => (value === null ? "정하지 않음" : `${value} ${unit}`);

// 로그인하면 로그인 버튼 자리에 나온다. 누르면 프로필이 작게 펼쳐진다
export function ProfileMenu({ account }: { account: Account }) {
  const { signOut } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { profile } = account;
  const health = healthSummary(profile.health);
  const initial = [...account.nickname][0];

  useEffect(() => setOpen(false), [pathname]);

  // 바깥을 누르거나 Esc를 누르면 닫기
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="profile-panel"
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-2 rounded-full pr-1 pl-1 hover:bg-white/50 sm:pr-3"
      >
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-espresso font-bold text-white">
          {initial}
        </span>
        <span className="sr-only max-w-32 truncate font-bold sm:not-sr-only">{account.nickname}</span>
        <span className="sr-only">프로필 보기</span>
      </button>
      {open && (
        <section
          id="profile-panel"
          aria-label="내 프로필"
          className="absolute top-14 right-0 w-80 max-w-[calc(100vw-2.5rem)] origin-top-right animate-pop overflow-hidden rounded border border-espresso bg-white"
        >
          <div className="flex items-center gap-3 border-b border-line px-5 py-4">
            <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-espresso text-xl font-bold text-white">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">{account.nickname}</p>
              <p>{account.guest ? "체험 중이라 저장되지 않아요" : `${profile.birthYear}년생`}</p>
            </div>
          </div>
          <dl className="space-y-3 px-5 py-4">
            <div>
              <dt className="text-mocha">건강 정보</dt>
              <dd className="font-bold">
                {!profile.healthConsent ? "동의하지 않음" : health.length ? health.join(" / ") : "입력한 내용 없음"}
              </dd>
            </div>
            <div className="flex gap-8">
              <div>
                <dt className="text-mocha">당류 목표</dt>
                <dd className="font-bold">{amount(profile.sugarGoalG, "g")}</dd>
              </div>
              <div>
                <dt className="text-mocha">카페인 목표</dt>
                <dd className="font-bold">{amount(profile.caffeineGoalMg, "mg")}</dd>
              </div>
            </div>
          </dl>
          <div className="flex gap-2 border-t border-line p-3">
            <ButtonLink to="/app/settings" className="flex-1">
              설정
            </ButtonLink>
            <Button variant="outline" className="flex-1" onClick={signOut}>
              {account.guest ? "체험 끝내기" : "로그아웃"}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
