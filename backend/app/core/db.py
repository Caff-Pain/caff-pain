from typing import Annotated
from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from app.core.config import settings


# DB 엔진 생성
engine = create_engine(
	settings.database_url,
	pool_pre_ping=True
)


# DB 엔진 세션 제작
SessionLocal = sessionmaker(engine)


# Base 객체
class Base(DeclarativeBase):
    pass


# DB 의존성 주입용 함수
def get_db():
    with SessionLocal() as db:
        yield db


# DB 의존성 주입 세션 객체
DbSession = Annotated[Session, Depends(get_db)]
