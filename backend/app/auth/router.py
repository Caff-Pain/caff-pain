import logging
import secrets
from typing import Annotated
from urllib.parse import urlencode
from fastapi import APIRouter, Cookie, HTTPException, Query
from fastapi.responses import RedirectResponse, Response
from app.auth import kakao, service
from app.auth.schemas import CodeIn, TokenOut
from app.core.config import settings
from app.core.db import DbSession


# Auth 라우터
router = APIRouter(
    prefix="/auth",
    tags=["auth"]
)

log = logging.getLogger("uvicorn.error")
COOKIE = "kakao_state"
COOKIE_PATH = "/auth/kakao"


# 프론트로 돌려보내기. 서버 기록에 남지 않도록 값은 주소의 # 뒤에 붙인다
def back_to_frontend(**values: str) -> Response:
    url = f"{settings.frontend_url}/login/callback#{urlencode(values)}"
    res = RedirectResponse(url, status_code=302)
    res.delete_cookie(COOKIE, path=COOKIE_PATH)
    return res


# 카카오 로그인 화면으로 보내기. nonce는 프론트가 만든 일회용 값
@router.get("/kakao/login")
def kakao_login(
    nonce: Annotated[str, Query(pattern=r"^[A-Za-z0-9-]{16,64}$")],
) -> Response:
    state = secrets.token_urlsafe(32)
    res = RedirectResponse(kakao.login_url(state), status_code=302)
    res.set_cookie(
        COOKIE, f"{state}.{nonce}", max_age=600, path=COOKIE_PATH,
        httponly=True, samesite="lax",
        secure=settings.kakao_redirect_uri.startswith("https://"),
    )
    return res


# 카카오에서 돌아오는 곳
@router.get("/kakao/callback")
def kakao_callback(
    db: DbSession,
    code: str | None = None,
    state: str | None = None,
    kakao_state: Annotated[str | None, Cookie()] = None,
) -> Response:
    # 내가 시작한 로그인이 맞는지 확인
    saved_state, _, nonce = (kakao_state or "").partition(".")
    if not state or not saved_state or not secrets.compare_digest(
        state.encode(), saved_state.encode()
    ):
        return back_to_frontend(error="invalid")
    if not code:
        return back_to_frontend(error="cancelled")

    try:
        kakao_id, nickname = kakao.fetch_user(code)
    except kakao.KakaoError as e:
        log.warning("카카오 로그인 실패: %s", e)
        return back_to_frontend(error="failed")

    login_code = service.login_with_kakao(db, kakao_id, nickname)
    return back_to_frontend(code=login_code, nonce=nonce)


# 일회용 코드를 로그인 토큰으로 바꾸기
@router.post("/exchange")
def exchange(body: CodeIn, db: DbSession) -> TokenOut:
    token = service.exchange_code(db, body.code)
    if token is None:
        raise HTTPException(401, "로그인 코드가 만료됐어요. 다시 로그인해 주세요")
    return TokenOut(access_token=token)