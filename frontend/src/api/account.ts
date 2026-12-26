// 로그인과 프로필의 서버 통신
import type { Account, Health, Temp } from "../features/profile/types";
import { ApiError, apiUrl, getToken, request, setToken } from "./client";

const NONCE = "caffpain.nonce";

// 백엔드가 주고받는 프로필 모양
interface ProfileDto {
  nickname: string;
  birth_year: number;
  weight_kg: number | null;
  health_consent: boolean;
  health: Health;
  sugar_goal_g: number | null;
  caffeine_goal_mg: number | null;
  temp: Temp;
  max_size_ml: number | null;
}

function toAccount(p: ProfileDto): Account {
  return {
    nickname: p.nickname,
    guest: false,
    profile: {
      birthYear: p.birth_year,
      weightKg: p.weight_kg,
      healthConsent: p.health_consent,
      health: p.health,
      sugarGoalG: p.sugar_goal_g,
      caffeineGoalMg: p.caffeine_goal_mg,
      temp: p.temp,
      maxSizeMl: p.max_size_ml,
    },
  };
}

function toDto({ nickname, profile: p }: Account): ProfileDto {
  return {
    nickname,
    birth_year: p.birthYear,
    weight_kg: p.weightKg,
    health_consent: p.healthConsent,
    health: p.health,
    sugar_goal_g: p.sugarGoalG,
    caffeine_goal_mg: p.caffeineGoalMg,
    temp: p.temp,
    max_size_ml: p.maxSizeMl,
  };
}

export const hasSession = () => getToken() !== null;

export function signOut() {
  setToken(null);
}

// 카카오 로그인 화면으로 이동
export function startKakaoLogin() {
  const nonce = crypto.randomUUID();
  sessionStorage.setItem(NONCE, nonce);
  window.location.assign(apiUrl(`/auth/kakao/login?nonce=${nonce}`));
}

// 돌아온 값이 이 창에서 시작한 로그인인지 확인하고 토큰을 받는다
export async function finishKakaoLogin(code: string, nonce: string | null): Promise<void> {
  const saved = sessionStorage.getItem(NONCE);
  sessionStorage.removeItem(NONCE);
  if (!saved || saved !== nonce) throw new ApiError(400, "로그인 요청을 확인할 수 없어요. 처음부터 다시 해 주세요.");
  const { access_token } = await request<{ access_token: string }>("POST", "/auth/exchange", { code });
  setToken(access_token);
}

// 카카오 로그인은 했지만 프로필을 아직 입력하지 않았으면 null
export async function loadAccount(): Promise<Account | null> {
  try {
    return toAccount(await request<ProfileDto>("GET", "/me/profile"));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function saveAccount(account: Account): Promise<Account> {
  return toAccount(await request<ProfileDto>("PUT", "/me/profile", toDto(account)));
}

export async function withdraw(): Promise<void> {
  await request<void>("DELETE", "/me");
  setToken(null);
}
