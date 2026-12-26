import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { startKakaoLogin } from "../../api/account";
import { Button } from "../../components/ui/Button";
import { Notice } from "../../components/ui/Notice";
import { usePageTitle } from "../../lib/usePageTitle";
import { useAuth } from "./AuthContext";
import { AuthLayout } from "./AuthLayout";
import { KakaoButton } from "./KakaoButton";

export function LoginPage() {
  usePageTitle("로그인");
  const { account, startAsGuest } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const error = (state as { error?: string } | null)?.error;

  // 체험 중인 사람은 여기서 진짜 계정으로 넘어갈 수 있다
  if (account && !account.guest) return <Navigate to="/app" replace />;

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold">로그인</h1>
      <p className="mt-3 text-lg text-mocha">카카오 계정으로 로그인해 주세요.</p>
      <div className="mt-8 space-y-3">
        {error && (
          <Notice kind="warn" role="alert">
            {error}
          </Notice>
        )}
        <KakaoButton label="카카오 로그인" onClick={startKakaoLogin} />
        <Button
          variant="outline"
          className="min-h-14 w-full text-lg"
          onClick={() => {
            startAsGuest();
            navigate("/app");
          }}
        >
          로그인 없이 체험하기
        </Button>
      </div>
      <p className="mt-8">
        처음이신가요?{" "}
        <Link to="/signup" className="font-bold underline underline-offset-4">
          회원가입
        </Link>
      </p>
    </AuthLayout>
  );
}
