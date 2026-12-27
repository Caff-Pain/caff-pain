from datetime import date
from typing import Literal
from pydantic import BaseModel
from app.profile.schemas import Allergen
from app.answers.schemas import AnswerCheck
from app.brands.schemas import Ai


# 음료. 브랜드가 공개하지 않은 값은 null
class Drink(BaseModel):
    id: str
    brand_id: str
    name: str
    temp: Literal["hot", "ice"]
    size_ml: int
    sugar_g: float | None
    caffeine_mg: float | None
    # 빈 목록은 "표시에 없음", null은 "정보 없음"
    allergens: list[Allergen] | None
    # 같은 시설에서 섞일 수 있는 성분
    may_contain: list[Allergen]
    checked_at: date
    url: str


# 음료 자료가 있는 브랜드
class CatalogBrand(BaseModel):
    id: str
    name: str
    ai_mentions: int
    mentions: dict[str, int]
    url: str | None


# 카탈로그 응답
class Catalog(BaseModel):
    source: str
    from_week: str
    to_week: str
    ai_total: int
    ais: list[Ai]
    brands: list[CatalogBrand]
    drinks: list[Drink]
    # 답변을 받지 못했으면 null
    answers: AnswerCheck | None