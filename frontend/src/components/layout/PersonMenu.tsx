import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../../features/auth/AuthContext";
import { healthSummary } from "../../features/profile/rules";
import type { Account } from "../../features/profile/types";
import { MORE } from "../../lib/site";
import { Button, ButtonLink } from "../ui/Button";

const amount = (value: number | null, unit: string) => (value === null ? "정하지 않음" : `${value} ${unit}`);

// 오른쪽 위의 사람 그림. 누르면 프로필과 설정, Q&A 같은 나머지 메뉴가 펼쳐진다
export function PersonMenu() {
  const { account, signOut } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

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
        aria-label={account ? `${account.nickname} 님의 프로필과 설정` : "로그인과 설정"}
        className="-mr-1 grid size-11 place-items-center rounded-full press hover:bg-butter"
      >
        <svg viewBox="0 0 24 24" className="size-7" fill={account ? "#ffc83d" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10.500" />
          <circle cx="12" cy="9.500" r="3.500" />
          <path d="M5.500 19.500q1.500-4.500 6.500-4.500t6.500 4.500" />
        </svg>
      </button>
      {open && (
        <section
          id="profile-panel"
          aria-label="내 프로필과 설정"
          className="absolute top-14 right-0 w-80 max-w-[calc(100vw-2.5rem)] origin-top-right animate-pop overflow-hidden rounded border border-espresso bg-white"
        >
          {account ? <Mine account={account} onSignOut={signOut} /> : <Guide />}
          <ul className="grid grid-cols-2 border-t border-line p-2 text-sm">
            {MORE.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="flex min-h-11 items-center px-3 hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// 로그인하지 않았을 때
function Guide() {
  return (
    <div className="px-5 py-4">
      <p className="font-bold">로그인하지 않아도 쓸 수 있어요</p>
      <p className="mt-1 text-sm">하루 목표와 피할 성분을 정하면 그에 맞춰 추천해요.</p>
      <div className="mt-3 flex gap-2">
        <ButtonLink to="/login" variant="outline" className="flex-1 px-2!">
          로그인
        </ButtonLink>
        <ButtonLink to="/signup" className="flex-1 px-2!">
          회원가입
        </ButtonLink>
      </div>
    </div>
  );
}

function Mine({ account, onSignOut }: { account: Account; onSignOut: () => void }) {
  const { profile } = account;
  const health = healthSummary(profile.health);
  return (
    <>
      <div className="border-b border-line px-5 py-4">
        <p className="truncate text-lg font-bold">{account.nickname}</p>
        <p>{account.guest ? "체험 중이라 설정이 저장되지 않아요" : `${profile.birthYear}년생`}</p>
      </div>
      <dl className="space-y-3 px-5 py-4">
        <div>
          <dt className="text-sm text-mocha">건강 정보</dt>
          <dd className="font-bold">
            {!profile.healthConsent ? "동의하지 않음" : health.length ? health.join(" / ") : "입력한 내용 없음"}
          </dd>
        </div>
        <div className="flex gap-8">
          <div>
            <dt className="text-sm text-mocha">당류 목표</dt>
            <dd className="font-bold">{amount(profile.sugarGoalG, "g")}</dd>
          </div>
          <div>
            <dt className="text-sm text-mocha">카페인 목표</dt>
            <dd className="font-bold">{amount(profile.caffeineGoalMg, "mg")}</dd>
          </div>
        </div>
      </dl>
      <div className="flex gap-2 border-t border-line p-3">
        <ButtonLink to="/app/settings" className="flex-1 px-2!">
          설정
        </ButtonLink>
        <Button variant="outline" className="flex-1 px-2!" onClick={onSignOut}>
          {account.guest ? "체험 끝내기" : "로그아웃"}
        </Button>
      </div>
    </>
  );
}
