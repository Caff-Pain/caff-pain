import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { SIDES } from "./colors";
import type { Fill } from "./fill";
import { type Box, Liquid } from "./Liquid";

// 한 컵을 반으로 나눠 왼쪽에 카페인, 오른쪽에 당류를 채운다. 저마다 자기 하루 목표까지 찬다
export function Halves({
  box,
  before,
  after,
  level,
  ice,
  iceAt,
  angle,
  wake,
  label,
}: {
  box: Box;
  before: Fill;
  after: Fill;
  // 하루 목표를 1로 본 양을 그릴 높이(0~1)로 바꾼다
  level: (ratio: number) => number;
  ice: number;
  // 반쪽 안에서 얼음이 뜨는 자리(왼쪽 0, 오른쪽 1)
  iceAt: number;
  angle: RefObject<number>;
  wake: RefObject<() => void>;
  label: (side: (typeof SIDES)[number], half: Box) => ReactNode;
}) {
  const left = useRef(() => {});
  const right = useRef(() => {});
  useEffect(() => {
    wake.current = () => {
      left.current();
      right.current();
    };
  }, [wake]);
  const w = box.w / 2;
  return SIDES.map((side, i) => {
    const half = { ...box, x: box.x + i * w, w };
    return (
      <Liquid
        key={side.id}
        id={side.id}
        box={half}
        levels={[level(before.ratios[side.id]), level(after.ratios[side.id])]}
        colors={side.colors}
        // 넘친 쪽은 얼음도 밀려 나가서, 위에 쓴 숫자를 가리지 않는다
        ice={after.ratios[side.id] > 1 ? 0 : ice}
        iceAt={iceAt}
        angle={angle}
        wake={i ? right : left}
        label={label(side, half)}
      />
    );
  });
}
