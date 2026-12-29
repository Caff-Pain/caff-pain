import { Link, useLocation } from "react-router";
import { MORE, NAV, SITE } from "../../lib/site";
import { Logo } from "../ui/Logo";

const link = "inline-flex min-h-11 items-center hover:underline underline-offset-4";

// 휴대폰에서는 음료를 고르고 적는 두 화면에 아래쪽 글을 두지 않는다. 같은 메뉴가 사람 그림 안에 있다
const APP_SCREENS = ["/", "/log"];

export function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className={`${APP_SCREENS.includes(pathname) ? "hidden md:block" : ""} border-t border-line text-sm text-mocha`}>
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        <nav aria-label="아래쪽 메뉴">
          <ul className="flex flex-wrap gap-x-5">
            {[...NAV.slice(1), ...MORE.slice(0, 4)].map((n) => (
              <li key={n.to}>
                <Link to={n.to} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/states" className={link}>
                자료가 없거나 늦을 때
              </Link>
            </li>
            <li>
              <Link to="/terms" className={link}>
                이용약관
              </Link>
            </li>
            <li>
              <Link to="/privacy" className={`${link} font-bold text-espresso`}>
                개인정보 처리방침
              </Link>
            </li>
            <li>
              <a href={SITE.github} className={link}>
                GitHub
              </a>
            </li>
          </ul>
        </nav>
        <p className="mt-3">
          {SITE.service}은 음료를 고를 때 참고하는 서비스이며, 진단이나 치료를 대신하지 않습니다.
        </p>
        <p className="mt-1">
          AI 추천 데이터 출처:{" "}
          <a href={SITE.genrank} className="underline underline-offset-4">
            GenRank.com
          </a>
        </p>
        <p className="mt-5 flex items-center gap-2">
          만든 팀 <Logo className="h-5 text-espresso" />
        </p>
        <p className="mt-2">© 2026 {SITE.team}</p>
      </div>
    </footer>
  );
}
