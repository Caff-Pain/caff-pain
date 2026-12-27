import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { writeDay } from "./dayLog";

// 마신 음료를 기록하고 추천 화면으로 간다. 로그인하지 않았으면 체험으로 연다
export function useStart() {
  const { account, startAsGuest } = useAuth();
  const navigate = useNavigate();
  return (ids?: string[]) => {
    if (ids) writeDay(ids);
    if (!account) startAsGuest();
    void navigate("/app");
  };
}
