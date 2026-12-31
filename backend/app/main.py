from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.answers.router import router as answers_router
from app.auth.router import router as auth_router
from app.catalog.router import router as catalog_router
from app.core.config import settings
from app.profile.router import router as profile_router
from app.brands.router import router as brands_router


# FastAPI 객체 생성
app = FastAPI(
    title="Caff-Pain"
)


# 우리 프론트에서 보내는 요청만 허용
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


# 라우터 등록
app.include_router(auth_router)
app.include_router(brands_router)
app.include_router(answers_router)
app.include_router(profile_router)
app.include_router(catalog_router)


# 서버가 켜져 있는지 확인
@app.get("/health")
def health():
    return {"status": "ok"}