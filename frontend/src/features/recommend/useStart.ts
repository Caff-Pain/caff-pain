import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { readDay, writeDay } from "./dayLog";

// 마신 음료를 기록하고 추천 화면으로 간다. 로그인하지 않았으면 체험으로 연다
export function useStart() {
  const { account, startAsGuest } = useAuth();
  const navigate = useNavigate();
  return (id?: string) => {
    const day = readDay();
    // 첫 화면에서 같은 음료를 다시 눌러도 한 잔으로 센다
    if (id && !day.includes(id)) writeDay([...day, id]);
    if (!account) startAsGuest();
    void navigate("/app");
  };
}
