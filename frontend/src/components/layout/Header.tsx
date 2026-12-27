import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useAuth } from "../../features/auth/AuthContext";
import { NAV, SITE } from "../../lib/site";
import { ButtonLink } from "../ui/Button";
import { Cup } from "../ui/Cup";
import { ProfileMenu } from "./ProfileMenu";

// 컴퓨터 화면의 위쪽 메뉴는 자리가 좁아서, 이 셋은 아래쪽 메뉴에만 둔다
const FOOTER_ONLY = ["/about", "/criteria", "/contact"];

const link = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center px-3 lg:px-2.5 font-medium whitespace-nowrap underline-offset-8 hover:underline ${isActive ? "font-bold underline decoration-tangerine decoration-3" : ""}`;

export function Header() {
  const { account, status } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  // 로그인한 뒤에는 소개 대신 추천 화면을 첫 화면으로 쓴다
  const items = account ? [{ to: "/app", label: "내 추천" }, ...NAV.filter((n) => n.to !== "/about")] : NAV;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-5 sm:gap-4 sm:px-8">
        <Link to={account ? "/app" : "/"} aria-label={`${SITE.service} 홈`} className="flex min-h-11 shrink-0 items-center gap-1.5 font-extrabold whitespace-nowrap sm:text-xl">
          <Cup body="#24130e" className="hidden h-8 min-[375px]:block" />
          {SITE.service}
        </Link>
        <nav aria-label="주 메뉴" className="ml-4 hidden lg:flex">
          {items.filter((n) => !FOOTER_ONLY.includes(n.to)).map((n) => (
            <NavLink key={n.to} to={n.to} className={link}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {account ? (
            <ProfileMenu account={account} />
          ) : status === "loading" ? null : (
            <>
              <Link to="/login" className="hidden min-h-11 items-center px-1 font-bold whitespace-nowrap hover:underline min-[340px]:flex sm:px-3">
                로그인
              </Link>
              <ButtonLink to="/signup" className="min-h-11! px-2.5! whitespace-nowrap sm:px-4!">
                회원가입
              </ButtonLink>
            </>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            onClick={() => setOpen(!open)}
            className="-mr-2.5 grid size-11 place-items-center rounded lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d={open ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"} />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="주 메뉴" className="border-t border-line px-2 py-2 lg:hidden">
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} className={link}>
              {n.label}
            </NavLink>
          ))}
          <div className="mt-2 border-t border-line pt-2 text-sm text-mocha">
            <div className="flex">
              <Link to="/terms" className="flex min-h-11 items-center px-3">
                이용약관
              </Link>
              <Link to="/privacy" className="flex min-h-11 items-center px-3 font-bold text-espresso">
                개인정보 처리방침
              </Link>
            </div>
            <p className="px-3 pb-2">음료를 고를 때 참고하는 서비스이며, 진단이나 치료를 대신하지 않습니다. 만든 팀 {SITE.team}</p>
          </div>
        </nav>
      )}
    </header>
  );
}
