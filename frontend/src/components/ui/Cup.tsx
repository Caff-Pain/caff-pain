import { Bandage } from "./Logo";

// 반창고 슬리브를 두른 컵. 로고 아이콘과 같은 모양
export function Cup({ className, body = "#ffffff" }: { className?: string; body?: string }) {
  return (
    <svg viewBox="0 0 240 280" className={className} aria-hidden="true">
      <g fill={body}>
        <rect x="62" y="16" width="116" height="40" rx="12" />
        <rect x="38" y="44" width="164" height="32" rx="12" />
        <path d="M50 86H190L174 248Q172.5 264 156 264H84Q67.500 264 66 248Z" />
      </g>
      <g transform="rotate(-16 120 168) translate(14 130) scale(1.293 1.19)">
        <Bandage />
      </g>
    </svg>
  );
}
