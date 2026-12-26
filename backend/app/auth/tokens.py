import hashlib
from datetime import datetime, timedelta, timezone
import jwt
from app.core.config import settings


# 일회용 로그인 코드를 알아볼 수 없는 값으로 변환
def hash_code(code: str) -> str:
    return hashlib.sha256(code.encode()).hexdigest()


# 로그인 토큰 발급
def create_access_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user_id), "iat": now, "exp": now + timedelta(days=7)}
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


# 로그인 토큰 확인
def read_access_token(token: str) -> int:
    payload = jwt.decode(
        token,
        settings.jwt_secret,
        algorithms=["HS256"],
        options={"require": ["sub", "exp"]},
    )
    return int(payload["sub"])
