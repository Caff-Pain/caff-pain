import { Link, NavLink } from "react-router";
import { NAV, SITE } from "../../lib/site";
import { Cup } from "../ui/Cup";
import { Logo } from "../ui/Logo";
import { PersonMenu } from "./PersonMenu";

// 컴퓨터에서는 다섯 메뉴가 가운데 놓이고, 휴대폰에서는 아래쪽(TabBar)에 놓인다
export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="flex h-16 items-center gap-4 px-5 sm:px-8">
        <Link to="/" aria-label={`${SITE.service} 홈`} className="flex min-h-11 shrink-0 items-center gap-2">
          <Cup body="#24130e" className="h-8" />
          <Logo className="h-6 w-auto" />
        </Link>
        <nav aria-label="주 메뉴" className="topnav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto md:ml-2">
          <PersonMenu />
        </div>
      </div>
    </header>
  );
}
