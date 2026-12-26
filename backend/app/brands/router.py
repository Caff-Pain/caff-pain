from fastapi import APIRouter, HTTPException
from app.brands import service
from app.brands.genrank import GenRankError
from app.brands.schemas import BrandList


# Brands 라우터
router = APIRouter(prefix="/brands", tags=["brands"])


# AI가 추천한 카페 브랜드 조회 엔드포인트
@router.get("")
def read_brands() -> BrandList:
    try:
        return service.get_brands()
    except GenRankError:
        raise HTTPException(503, "AI 추천 브랜드를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요")