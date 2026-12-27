from pathlib import Path
from pydantic import TypeAdapter
from app.brands.schemas import BrandList
from app.brands.service import get_brands
from app.catalog.schemas import Catalog, CatalogBrand, Drink
from app.answers.service import get_answers


# 우리 브랜드와 GenRank에 나오는 이름
BRANDS = {
    "compose": ("컴포즈커피", ["컴포즈커피"]),
    "twosome": ("투썸플레이스", ["투썸", "투썸플레이스"]),
    "mega": ("메가MGC커피", ["메가커피", "메가엠지씨커피"]),
    "paik": ("빽다방", ["빽다방"]),
    "starbucks": ("스타벅스", ["스타벅스"]),
}

# 브랜드 공식 페이지에서 옮긴 음료. 잘못된 값이 있으면 서버가 켜지지 않는다
DRINKS = TypeAdapter(list[Drink]).validate_json(
    Path(__file__).with_name("drinks.json").read_bytes()
)


# GenRank 결과에서 우리 브랜드 찾기. 이름이 둘이면 AI마다 더 많이 언급된 쪽을 쓴다
def match_brand(brand_id: str, genrank: BrandList) -> CatalogBrand:
    name, aliases = BRANDS[brand_id]
    found = [b for b in genrank.brands if b.name in aliases]
    mentions = {ai.id: max((b.mentions.get(ai.id, 0) for b in found), default=0) for ai in genrank.ais}
    best = min(found, key=lambda b: b.rank, default=None)
    return CatalogBrand(
        id=brand_id,
        name=name,
        ai_mentions=sum(count > 0 for count in mentions.values()),
        mentions=mentions,
        url=best.url if best else None,
    )


# AI 추천 브랜드와 음료를 합치기
def get_catalog() -> Catalog:
    genrank = get_brands()
    return Catalog(
        source=genrank.source,
        from_week=genrank.from_week,
        to_week=genrank.to_week,
        ai_total=genrank.ai_total,
        ais=genrank.ais,
        brands=[match_brand(brand_id, genrank) for brand_id in BRANDS],
        drinks=DRINKS,
        answers=get_answers(),
    )