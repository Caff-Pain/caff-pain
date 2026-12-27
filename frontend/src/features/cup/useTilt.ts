import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

const MAX = Math.PI / 3;
// 마우스로는 살짝만 기운다
const MOUSE = 0.16;

type AskFirst = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

// 화면이 기운 만큼 수면이 기우는 각도. 휴대폰은 기울기 센서, 컴퓨터는 마우스 위치로 정한다
export function useTilt(onChange: RefObject<() => void>) {
  const angle = useRef(0);
  // 아이폰은 버튼을 눌러 허용해야 센서를 읽을 수 있다. 센서가 없는 컴퓨터에는 묻지 않는다
  const [ask, setAsk] = useState(false);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const set = (next: number) => {
      angle.current = Math.max(-MAX, Math.min(MAX, next));
      onChange.current();
    };
    const turn = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (beta === null || gamma === null) return;
      setAsk(false);
      const [b, g] = [(beta * Math.PI) / 180, (gamma * Math.PI) / 180];
      // 휴대폰 화면에서 본 위쪽 방향
      const x = -Math.cos(b) * Math.sin(g);
      const y = Math.sin(b);
      // 책상에 눕혀 두면 어느 쪽이 위인지 알 수 없어 수평으로 둔다
      const flat = Math.min(1, Math.hypot(x, y) / 0.35);
      set(Math.atan2(x, Math.abs(y)) * flat);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") set((e.clientX / window.innerWidth - 0.5) * 2 * MOUSE);
    };
    const touch = window.matchMedia("(pointer: coarse)").matches;
    setAsk(touch && typeof (window.DeviceOrientationEvent as AskFirst | undefined)?.requestPermission === "function");
    window.addEventListener("deviceorientation", turn);
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("deviceorientation", turn);
      window.removeEventListener("pointermove", move);
    };
  }, [onChange]);

  const allow = useCallback(async () => {
    try {
      const answer = await (DeviceOrientationEvent as AskFirst).requestPermission?.();
      setDenied(answer !== "granted");
    } catch {
      setDenied(true);
    }
    setAsk(false);
  }, []);

  return { angle, ask, allow, denied };
}
