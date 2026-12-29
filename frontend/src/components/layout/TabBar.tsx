import { NavLink } from "react-router";
import { NAV } from "../../lib/site";

const ICONS: Record<string, React.ReactNode> = {
  "/": <path d="M5 4h14l-2 16.500H7zM5.800 10q3-1.800 6.200 0t6.200 0" />,
  "/log": <path d="M5 3.500h14v17H5zM8.500 8.500h7M8.500 12.500h7M8.500 16.500h4" />,
  "/answers": <path d="M4 4.500h16v11.500h-9l-4.500 4v-4H4zM8.500 10.200h7" />,
  "/brands": <path d="M4 9.500V20h16V9.500M3 9.500L5 4h14l2 5.500zM9.500 20v-5.500h5V20" />,
  "/after": <path d="M4.500 6h15M4.500 12h15M4.500 18h9M8 9.800l8 4.400" />,
};

// 휴대폰의 아래쪽 메뉴. 컴퓨터에서는 같은 메뉴가 머리말에 있다
export function TabBar() {
  return (
    <nav aria-label="주 메뉴" className="tabbar">
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.to === "/"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONS[n.to]}
          </svg>
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}
