import logging
from fastapi import APIRouter, HTTPException
from app.auth import kakao
from app.auth import service as auth_service
from app.auth.deps import UserId
from app.core.db import DbSession
from app.profile import service
from app.profile.schemas import Profile


# 로거 생성
log = logging.getLogger("uvicorn.error")


# Me 라우터
router = APIRouter(
    prefix="/me",
    tags=["me"]
)


# 프로필 조회 엔드포인트
@router.get("/profile")
def read_profile(user_id: UserId, db: DbSession) -> Profile:
    profile = service.get_profile(db, user_id)
    if profile is None:
        raise HTTPException(404, "프로필이 없습니다.")
    return profile


# 프로필 저장 엔드포인트
@router.put("/profile")
def save_profile(body: Profile, user_id: UserId, db: DbSession) -> Profile:
    try:
        service.save_profile(db, user_id, body)
    except service.ConsentRequiredError:
        raise HTTPException(403, "건강 정보 동의가 필요합니다.")
    return body


# 회원 탈퇴 엔드포인트
@router.delete("", status_code=204)
def withdraw(user_id: UserId, db: DbSession) -> None:
    try:
        auth_service.withdraw(db, user_id)
    except kakao.KakaoError as e:
        log.warning("카카오 연결 끊기 실패: %s", e)
        raise HTTPException(502, "탈퇴하지 못했어요. 잠시 뒤 다시 시도해 주세요")