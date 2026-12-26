import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { Button } from "../../components/ui/Button";
import { useAuth } from "./AuthContext";

// 로그인하지 않았으면 로그인 화면으로 보낸다
export function RequireAuth({ children }: { children: ReactNode }) {
  const { account, status, retry } = useAuth();
  if (account) return children;
  if (status === "signup") return <Navigate to="/signup" replace />;
  if (status === "ready") return <Navigate to="/login" replace />;

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8" role="status">
      {status === "loading" ? (
        <p>내 정보를 불러오고 있어요.</p>
      ) : (
        <>
          <p className="font-bold">서버에 연결하지 못했어요.</p>
          <Button className="mt-4" onClick={() => void retry()}>
            다시 시도
          </Button>
        </>
      )}
    </div>
  );
}
