import { BANDAGE_X, CAFF_PATH, LOGO_WIDTH, PAIN_PATH } from "./logoPaths";

// 로고의 하이픈이자 컵 슬리브로 쓰는 반창고. 가로 164, 세로 64
export function Bandage() {
  return (
    <g>
      <rect width="164" height="64" rx="32" fill="#ff7a45" />
      <rect x="52" width="60" height="64" fill="#ffd6c4" />
      <g fill="#a83a12">
        {[22, 38, 126, 142].flatMap((x) => [22, 42].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />))}
      </g>
    </g>
  );
}

// 글자 색은 부모의 글자 색을 따라간다
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${LOGO_WIDTH} 104`} className={className} role="img" aria-label="Caff-Pain">
      <path d={CAFF_PATH} fill="currentColor" />
      <g transform={`translate(${BANDAGE_X - 1} 46) rotate(-18 38 15) scale(0.463)`}>
        <Bandage />
      </g>
      <path d={PAIN_PATH} fill="currentColor" />
    </svg>
  );
}
