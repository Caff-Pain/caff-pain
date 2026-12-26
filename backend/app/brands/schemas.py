from pydantic import BaseModel


# AI가 추천한 브랜드
class Brand(BaseModel):
    id: str
    name: str
    rank: int
    ai_mentions: int
    url: str


# 브랜드 목록 응답
class BrandList(BaseModel):
    source: str = "GenRank.com"
    from_week: str
    to_week: str
    ai_total: int
    brands: list[Brand]