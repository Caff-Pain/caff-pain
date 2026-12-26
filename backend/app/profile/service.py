from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.auth.models import User
from app.profile.crypto import decrypt_health, encrypt_health
from app.profile.models import UserProfile
from app.profile.schemas import Health, Profile


# 건강 정보 동의 문구 버전. 문구나 수집 항목을 바꾸면 이 값도 바꾸기
CONSENT_VERSION = "2026-12-26-v2"


# 건강 정보 동의가 없을 때
class ConsentRequiredError(Exception):
    pass


# 프로필 조회. 없으면 None
def get_profile(db: Session, user_id: int) -> Profile | None:
    row = db.get(UserProfile, user_id)
    if row is None:
        return None

    user = db.get_one(User, user_id)
    health = decrypt_health(row.health_encrypted) if row.health_encrypted else {}
    return Profile(
        nickname=user.nickname,
        birth_year=row.birth_year,
        weight_kg=row.weight_kg,
        health_consent=row.consent_at is not None,
        health=Health(**health),
        sugar_goal_g=row.sugar_goal_g,
        caffeine_goal_mg=row.caffeine_goal_mg,
        temp=row.temp,
        max_size_ml=row.max_size_ml,
    )


# 동의 여부에 따라 건강 정보 저장 또는 삭제
def apply_health(row: UserProfile, body: Profile) -> None:
    if not body.health_consent:
        row.consent_at = None
        row.consent_version = None
        row.health_encrypted = None
        return

    # 처음 동의했거나 문구가 바뀌었을 때만 동의 시각 기록
    if row.consent_at is None or row.consent_version != CONSENT_VERSION:
        row.consent_at = datetime.now(timezone.utc)
        row.consent_version = CONSENT_VERSION
    row.health_encrypted = encrypt_health(body.health.model_dump())


# 프로필 저장
def save_profile(db: Session, user_id: int, body: Profile) -> None:
    if body.health != Health() and not body.health_consent:
        raise ConsentRequiredError

    # 새 프로필을 db에 넣은 뒤 조회하면 값이 비어 있는 채로 저장되므로 먼저 처리
    db.get_one(User, user_id).nickname = body.nickname

    # 있으면 수정, 없으면 새로 만들기
    row = db.get(UserProfile, user_id)
    if row is None:
        row = UserProfile(user_id=user_id)
        db.add(row)

    row.birth_year = body.birth_year
    row.weight_kg = body.weight_kg
    row.sugar_goal_g = body.sugar_goal_g
    row.caffeine_goal_mg = body.caffeine_goal_mg
    row.temp = body.temp
    row.max_size_ml = body.max_size_ml
    apply_health(row, body)
    db.commit()


# 프로필 삭제
def delete_profile(db: Session, user_id: int) -> None:
    row = db.get(UserProfile, user_id)
    if row is not None:
        db.delete(row)
        db.commit()