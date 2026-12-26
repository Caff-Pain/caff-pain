// 백엔드와 통신하는 공통 부분
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const TOKEN = "caffpain.token";
const TIMEOUT_MS = 20_000;

export class ApiError extends Error {
  // 서버에 닿지 못했으면 status는 0
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// 화면에 보여 줄 오류 문구
export function errorText(e: unknown): string {
  return e instanceof ApiError ? e.message : "문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.";
}

export function apiUrl(path: string): string {
  return API_URL + path;
}

// 저장소를 쓸 수 없는 브라우저에서는 새로고침하기 전까지만 로그인이 유지된다
let memoryToken: string | null = null;

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN);
  } catch {
    return memoryToken;
  }
}

export function setToken(token: string | null) {
  memoryToken = token;
  try {
    if (token === null) localStorage.removeItem(TOKEN);
    else localStorage.setItem(TOKEN, token);
  } catch {
    // 메모리에만 남긴다
  }
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new ApiError(0, "서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }

  if (!res.ok) {
    // 백엔드는 오류 문구를 detail에 담는다. 입력값 오류는 문구 대신 목록이 온다
    const data = (await res.json().catch(() => null)) as { detail?: unknown } | null;
    const text = typeof data?.detail === "string" ? data.detail : "요청을 처리하지 못했어요. 입력한 내용을 확인해 주세요.";
    throw new ApiError(res.status, text);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}
