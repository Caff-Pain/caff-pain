from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.db import Base


# 프로필 모델 클래스
class UserProfile(Base):
    __tablename__ = "user_profiles"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    birth_year: Mapped[int]
    weight_kg: Mapped[int | None]
    temp: Mapped[str] = mapped_column(String(5), server_default="any")
    max_size_ml: Mapped[int | None]
    sugar_goal_g: Mapped[int | None]
    caffeine_goal_mg: Mapped[int | None]
    health_encrypted: Mapped[str | None] = mapped_column(Text)
    consent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    consent_version: Mapped[str | None] = mapped_column(String(20))
