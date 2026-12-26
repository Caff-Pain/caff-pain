import secrets
from datetime import datetime, timedelta, timezone
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from app.auth.models import LoginCode, User
from app.auth.tokens import create_access_token, hash_code
from app.auth import kakao


# 회원을 찾고, 없으면 새로 만들기
def find_or_create_user(db: Session, kakao_id: int, nickname: str | None) -> User:
    user = db.scalar(select(User).where(User.kakao_id == kakao_id))
    if user is None:
        user = User(kakao_id=kakao_id, nickname=nickname)
        db.add(user)
        db.flush()
    return user


# 만료된 코드를 지우고 새 일회용 코드 발급
def issue_login_code(db: Session, user_id: int) -> str:
    now = datetime.now(timezone.utc)
    db.execute(delete(LoginCode).where(LoginCode.expires_at < now))
    code = secrets.token_urlsafe(32)
    db.add(LoginCode(
        code_hash=hash_code(code),
        user_id=user_id,
        expires_at=now + timedelta(minutes=2),
    ))
    return code


# 카카오 회원 정보로 로그인
def login_with_kakao(db: Session, kakao_id: int, nickname: str | None) -> str:
    user = find_or_create_user(db, kakao_id, nickname)
    code = issue_login_code(db, user.id)
    db.commit()
    return code


# 일회용 코드를 로그인 토큰으로 바꾸기. 쓸 수 없는 코드면 None
def exchange_code(db: Session, code: str) -> str | None:
    user_id = db.scalar(
        delete(LoginCode)
        .where(
            LoginCode.code_hash == hash_code(code),
            LoginCode.expires_at > datetime.now(timezone.utc),
        )
        .returning(LoginCode.user_id)
    )
    db.commit()
    return create_access_token(user_id) if user_id is not None else None


# 회원 탈퇴. 프로필과 로그인 코드는 DB가 함께 지운다
def withdraw(db: Session, user_id: int) -> None:
    user = db.get_one(User, user_id)
    kakao.unlink(user.kakao_id)
    db.delete(user)
    db.commit()