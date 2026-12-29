import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Logo } from "../../components/ui/Logo";

const KEY = "caffpain.started";
const POUR_MS = 650;

type Step = "ready" | "pouring" | "gone";

// 처음 온 사람에게만 보여 주는 화면. 한 번 시작하면 이 기기에서는 다시 나오지 않는다
export function Intro({ children }: { children: ReactNode }) {
  // 미리 만든 HTML과 같게 그린 다음에, 시작한 적이 있는지 확인한다
  const [step, setStep] = useState<Step>("ready");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (document.documentElement.classList.contains("started")) setStep("gone");
    return () => clearTimeout(timer.current);
  }, []);
  // 처음 화면이 덮고 있는 동안에는 뒤쪽을 키보드로 고를 수 없게 한다
  useEffect(() => {
    if (step === "gone") return;
    const behind = document.querySelectorAll<HTMLElement>("body header, footer, .tabbar, .home");
    behind.forEach((el) => (el.inert = true));
    return () => behind.forEach((el) => (el.inert = false));
  }, [step]);

  const start = () => {
    if (step !== "ready") return;
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // 저장할 수 없으면 다음에 다시 보여 준다
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStep("pouring");
    // 음료가 화면을 채운 다음에 컵이 나온다
    timer.current = setTimeout(
      () => {
        document.documentElement.classList.add("started");
        setStep("gone");
        document.getElementById("main")?.focus({ preventScroll: true });
      },
      calm ? 0 : POUR_MS,
    );
  };

  return (
    <>
      {step !== "gone" && (
        <section className="intro" data-pouring={step === "pouring"} aria-label="처음 화면">
          <div className="intro-in">
            <Logo className="intro-logo" />
            <p>
              오늘 마신 카페인과 당류를 세어서
              <br />
              다음 카페 음료를 골라 드려요
            </p>
            <Button className="intro-start" onClick={start}>
              시작하기
            </Button>
          </div>
          <div className="intro-pour" aria-hidden="true">
            <svg viewBox="0 0 1200 90" preserveAspectRatio="none">
              <path d="M0 40Q75 5 150 40T300 40T450 40T600 40T750 40T900 40T1050 40T1200 40V82H0Z" fill="#6b4636" />
              <path d="M0 62Q100 32 200 62T400 62T600 62T800 62T1000 62T1200 62V90H0Z" fill="#ff7a45" />
            </svg>
          </div>
        </section>
      )}
      {children}
    </>
  );
}
