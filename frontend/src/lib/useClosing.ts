import { useEffect } from "react";

const LOOK_MS = 1000;

// 다 됐다는 안내를 1초 보여 준 뒤에 창을 닫는다
export function useClosing(done: boolean, close: () => void) {
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(close, LOOK_MS);
    return () => clearTimeout(timer);
    // close가 새로 만들어져도 기다린 시간은 그대로 둔다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
}
