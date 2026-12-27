import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import * as api from "../../api/account";
import { ApiError } from "../../api/client";
import { clearSeen } from "../catalog/lastSeen";
import type { Account } from "../profile/types";
import { clearDay } from "../recommend/dayLog";
import { endGuest, GUEST, isGuest, rememberGuest } from "./guest";

// loading: 로그인 확인 중, offline: 서버에 닿지 못함, signup: 카카오 로그인은 했고 프로필이 없음
type Status = "loading" | "offline" | "signup" | "ready";

interface Auth {
  account: Account | null;
  status: Status;
  retry: () => Promise<void>;
  finishLogin: (code: string, nonce: string | null) => Promise<Account | null>;
  startAsGuest: () => void;
  save: (account: Account) => Promise<Account>;
  signOut: () => void;
  withdraw: (next: string) => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  // 확인이 겹치면 마지막 결과만 쓴다
  const latest = useRef(0);

  const retry = useCallback(async () => {
    const turn = ++latest.current;
    setStatus("loading");
    try {
      const found = await api.loadAccount();
      if (turn !== latest.current) return;
      setAccount(found);
      setStatus(found ? "ready" : "signup");
    } catch (e) {
      if (turn !== latest.current) return;
      const expired = e instanceof ApiError && e.status === 401;
      if (expired) api.signOut();
      setStatus(expired ? "ready" : "offline");
    }
  }, []);

  // 새로고침해도 로그인 상태 유지
  useEffect(() => {
    if (api.hasSession()) {
      void retry();
      return;
    }
    if (isGuest()) setAccount(GUEST);
    setStatus("ready");
  }, [retry]);

  const auth = useMemo<Auth>(
    () => ({
      account,
      status,
      retry,
      finishLogin: async (code, nonce) => {
        latest.current++;
        try {
          await api.finishKakaoLogin(code, nonce);
          const found = await api.loadAccount();
          endGuest();
          setAccount(found);
          setStatus(found ? "ready" : "signup");
          return found;
        } catch (e) {
          setStatus("ready");
          throw e;
        }
      },
      // 체험 프로필은 저장하지 않는다
      startAsGuest: () => {
        rememberGuest();
        setAccount(GUEST);
      },
      save: async (next) => {
        const saved = next.guest ? next : await api.saveAccount(next);
        setAccount(saved);
        setStatus("ready");
        return saved;
      },
      // 화면에 남은 개인정보까지 비우려고 페이지를 새로 연다
      signOut: () => {
        api.signOut();
        endGuest();
        clearDay();
        clearSeen();
        window.location.assign("/");
      },
      withdraw: async (next) => {
        await api.withdraw();
        clearDay();
        clearSeen();
        window.location.assign(next);
      },
    }),
    [account, status, retry],
  );

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth는 AuthProvider 안에서만 쓸 수 있습니다");
  return auth;
}
