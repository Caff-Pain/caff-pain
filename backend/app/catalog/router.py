from fastapi import APIRouter, HTTPException
from app.brands.genrank import GenRankError
from app.catalog import service
from app.catalog.schemas import Catalog


# Catalog 라우터
router = APIRouter(prefix="/catalog", tags=["catalog"])


# AI 추천 브랜드와 음료 조회 엔드포인트
@router.get("")
def read_catalog() -> Catalog:
    try:
        return service.get_catalog()
    except GenRankError:
        raise HTTPException(503, "추천 자료를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요")