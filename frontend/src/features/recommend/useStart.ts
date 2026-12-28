import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { readDay, writeDay } from "./dayLog";

// 마신 음료를 기록하고 추천 화면으로 간다. 로그인하지 않았으면 체험으로 연다
export function useStart() {
  const { account, startAsGuest } = useAuth();
  const navigate = useNavigate();
  // to: next는 맞는 다음 잔, drank는 오늘 마신 음료, pick은 마신 음료를 고르는 창
  return (to: "next" | "drank" | "pick", ids: string[] = []) => {
    const day = readDay();
    // 첫 화면에서 같은 음료를 다시 눌러도 한 잔으로 센다
    const added = ids.filter((id) => !day.includes(id));
    if (added.length) writeDay([...day, ...added]);
    if (!account) startAsGuest();
    void navigate(to === "next" ? "/app/next" : "/app", { state: { pick: to === "pick" } });
  };
}
