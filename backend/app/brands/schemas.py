from pydantic import BaseModel


# GenRank가 질문하는 AI
class Ai(BaseModel):
    id: str
    name: str


# AI가 추천한 브랜드
class Brand(BaseModel):
    id: str
    name: str
    rank: int
    ai_mentions: int
    # AI마다 최근 4주 답변에서 언급한 횟수
    mentions: dict[str, int]
    url: str


# 브랜드 목록 응답
class BrandList(BaseModel):
    source: str = "GenRank.com"
    from_week: str
    to_week: str
    ai_total: int
    ais: list[Ai]
    brands: list[Brand]