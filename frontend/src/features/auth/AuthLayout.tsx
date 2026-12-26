import type { ReactNode } from "react";

// 로그인과 회원가입의 공통 틀
export function AuthLayout({ wide = false, children }: { wide?: boolean; children: ReactNode }) {
  return <div className={`mx-auto px-5 py-12 md:py-16 ${wide ? "max-w-2xl" : "max-w-md"}`}>{children}</div>;
}
