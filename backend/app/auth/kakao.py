from urllib.parse import urlencode
import httpx
from app.core.config import settings


class KakaoError(Exception):
    pass


# 카카오 로그인 화면 주소
def login_url(state: str) -> str:
    query = urlencode({
        "response_type": "code",
        "client_id": settings.kakao_rest_api_key,
        "redirect_uri": settings.kakao_redirect_uri,
        "state": state,
    })
    return f"https://kauth.kakao.com/oauth/authorize?{query}"


# 인가 코드로 회원번호와 닉네임 가져오기
def fetch_user(code: str) -> tuple[int, str | None]:
    try:
        with httpx.Client(timeout=10) as client:
            # 인가 코드를 카카오 토큰으로 바꾸기
            token_res = client.post(
                "https://kauth.kakao.com/oauth/token",
                data={
                    "grant_type": "authorization_code",
                    "client_id": settings.kakao_rest_api_key,
                    "client_secret": settings.kakao_client_secret,
                    "redirect_uri": settings.kakao_redirect_uri,
                    "code": code,
                },
            )
            token_res.raise_for_status()
            token = token_res.json()["access_token"]

            # 토큰으로 회원 정보 가져오기
            me_res = client.get(
                "https://kapi.kakao.com/v2/user/me",
                headers={"Authorization": f"Bearer {token}"},
            )
            me_res.raise_for_status()
    except httpx.HTTPStatusError as e:
        # 토큰이나 개인정보 없이 카카오 오류 코드만 남기기
        try:
            reason = e.response.json().get("error_code", "")
        except ValueError:
            reason = ""
        raise KakaoError(f"{e.response.status_code} {reason}") from None
    except httpx.HTTPError as e:
        raise KakaoError(type(e).__name__) from None

    me = me_res.json()
    profile = (me.get("kakao_account") or {}).get("profile") or {}
    return me["id"], profile.get("nickname")


# 카카오 계정과 우리 앱의 연결 끊기
def unlink(kakao_id: int) -> None:
    try:
        res = httpx.post(
            "https://kapi.kakao.com/v1/user/unlink",
            headers={"Authorization": f"KakaoAK {settings.kakao_admin_key}"},
            data={"target_id_type": "user_id", "target_id": kakao_id},
            timeout=10,
        )
    except httpx.HTTPError as e:
        raise KakaoError(type(e).__name__) from None
    if res.is_success:
        return

    # -101은 이미 연결이 끊긴 회원이라 성공으로 본다
    try:
        code = res.json().get("code")
    except ValueError:
        code = None
    if code != -101:
        raise KakaoError(f"{res.status_code} {code}")
