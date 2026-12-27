// 음료 이름에서 색을 정한다. 앞에 있는 낱말이 먼저다
const COLORS: [string, string][] = [
  ["말차", "#9bb35f"],
  ["흑당", "#a06a42"],
  ["라떼", "#c9966a"],
  ["자몽", "#f28a63"],
  ["유자", "#f3c04a"],
  ["복숭아", "#dc9a55"],
  ["아이스티", "#c98f45"],
  ["레몬", "#f3d25a"],
  ["페퍼민트", "#c9d68a"],
  ["캐모마일", "#ecc766"],
  ["보리", "#c98f45"],
  ["콤부차", "#f1dc7c"],
];
const COFFEE = "#4a2617";

export const drinkColor = (name: string) => COLORS.find(([word]) => name.includes(word))?.[1] ?? COFFEE;

export function DrinkIcon({ name, temp, className }: { name: string; temp: "hot" | "ice"; className?: string }) {
  const color = drinkColor(name);
  if (temp === "ice") {
    return (
      <svg viewBox="0 0 48 56" className={className} aria-hidden="true">
        <path d="M27 14L31 1" stroke="#ff7a45" strokeWidth="3" strokeLinecap="round" />
        <path d="M9 12H39L35.500 52Q35.300 54 33 54H15Q12.700 54 12.500 52Z" fill="#fff" />
        <path d="M10.500 20H37.500L34.800 50Q34.600 52 32.600 52H15.400Q13.400 52 13.200 50Z" fill={color} />
        <g fill="#fff" fillOpacity=".55">
          <rect x="14" y="21" width="9" height="9" rx="1.500" transform="rotate(-12 18 25)" />
          <rect x="25" y="23" width="9" height="9" rx="1.500" transform="rotate(14 29 27)" />
        </g>
        <path d="M9 12H39L35.500 52Q35.300 54 33 54H15Q12.700 54 12.500 52Z" fill="none" stroke="#b9a196" strokeWidth="1.500" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 56" className={className} aria-hidden="true">
      <path d="M36 29H40Q45 29 45 35T38 42H34" fill="none" stroke="#b9a196" strokeWidth="3.500" />
      <path d="M5 24H37V41Q37 52 26 52H16Q5 52 5 41Z" fill="#fff" stroke="#b9a196" strokeWidth="1.500" />
      <ellipse cx="21" cy="24.500" rx="16" ry="5" fill="#fff" stroke="#b9a196" strokeWidth="1.500" />
      <ellipse cx="21" cy="25" rx="13" ry="3.500" fill={color} />
      <path d="M15 15Q12 11 15 7M26 15Q23 11 26 7" fill="none" stroke="#b9a196" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
