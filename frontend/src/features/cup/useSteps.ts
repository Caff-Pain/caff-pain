import { useEffect, useRef, useState } from "react";
import type { Step } from "./Steps";

// 컵이 차는 것을 보고 나서 다음 차례로 넘어가는 시간
const LOOK_MS = 850;

// 음료를 고르면 컵이 차는 모습을 보여 준 뒤 다음 차례로 넘어간다
export function useSteps() {
  const [step, setStep] = useState<Step>("had");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nextRef = useRef<HTMLButtonElement>(null);
  const cupRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = (to: Step) => {
    clearTimeout(timer.current);
    setStep(to);
  };
  // 컵이 화면 밖에 있으면 보이는 곳으로 옮긴다
  const showCup = () => {
    const top = cupRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 64 || top > window.innerHeight * 0.6) cupRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const advance = () => {
    showCup();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setStep("next");
      // 누른 버튼이 사라져도 키보드로 이어서 쓸 수 있게 한다
      nextRef.current?.focus({ preventScroll: true });
    }, LOOK_MS);
  };
  return { step, go, advance, showCup, nextRef, cupRef };
}
