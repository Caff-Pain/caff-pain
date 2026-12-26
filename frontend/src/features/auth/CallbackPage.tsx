import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { errorText } from "../../api/client";
import { usePageTitle } from "../../lib/usePageTitle";
import { useAuth } from "./AuthContext";
import { AuthLayout } from "./AuthLayout";

const ERRORS: Record<string, string> = {
  cancelled: "카카오 로그인을 취소했어요.",
  invalid: "로그인 요청을 확인할 수 없어요. 처음부터 다시 해 주세요.",
};

// 카카오 로그인을 마치고 돌아오는 곳
export function CallbackPage() {
  usePageTitle("로그인");
  const { finishLogin } = useAuth();
  const navigate = useNavigate();
  const started = useRef(false);

  useEffect(() => {
    // 로그인 코드는 한 번만 쓸 수 있어서 두 번 실행되지 않게 막는다
    if (started.current) return;
    started.current = true;

    const values = new URLSearchParams(window.location.hash.slice(1));
    const code = values.get("code");
    const fail = (error: string) => navigate("/login", { replace: true, state: { error } });

    if (!code) {
      fail(ERRORS[values.get("error") ?? ""] ?? "카카오 로그인에 실패했어요. 다시 시도해 주세요.");
      return;
    }
    finishLogin(code, values.get("nonce")).then(
      (account) => navigate(account ? "/app" : "/signup", { replace: true }),
      (e: unknown) => fail(errorText(e)),
    );
  }, [finishLogin, navigate]);

  return (
    <AuthLayout>
      <p role="status">로그인하고 있어요.</p>
    </AuthLayout>
  );
}
