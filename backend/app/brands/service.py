import logging
import time
from threading import Lock
from app.brands import genrank
from app.brands.schemas import Ai, Brand, BrandList


log = logging.getLogger("uvicorn.error")

CATEGORY = "places-cafes"   # 카페 및 베이커리
FRESH_SECONDS = 60 * 60     # 받은 결과를 다시 쓰는 시간
RETRY_SECONDS = 60          # 실패한 뒤 다시 시도할 때까지 기다리는 시간

lock = Lock()
saved: BrandList | None = None
next_fetch = 0.0


# GenRank 응답에서 필요한 값만 꺼내기
def to_brand_list(matrix: dict) -> BrandList:
    return BrandList(
        from_week=matrix["window"]["from_week"],
        to_week=matrix["window"]["to_week"],
        ai_total=len(matrix["surfaces"]),
        ais=[Ai(id=s["model_id"], name=s["name"]) for s in matrix["surfaces"]],
        brands=[
            Brand(
                id=row["id"],
                name=row["name"],
                rank=row["rank"],
                ai_mentions=sum(cell["mentions"] > 0 for cell in row["cells"]),
                mentions={cell["model_id"]: cell["mentions"] for cell in row["cells"]},
                url=f"https://www.genrank.com/ko-kr/e/{row['id']}",
            )
            for row in matrix["rows"]
        ],
    )


# 브랜드 목록 조회. 한 시간이 지났으면 GenRank에서 새로 받는다
def get_brands() -> BrandList:
    global saved, next_fetch
    # 여러 요청이 한꺼번에 와도 GenRank는 한 번만 부른다
    with lock:
        now = time.monotonic()
        if now >= next_fetch:
            try:
                saved = to_brand_list(genrank.fetch_matrix(CATEGORY))
                next_fetch = now + FRESH_SECONDS
            except (genrank.GenRankError, KeyError, TypeError, ValueError) as e:
                log.warning("GenRank 조회 실패: %s %s", type(e).__name__, e)
                next_fetch = now + RETRY_SECONDS
        # 새로 받지 못하면 마지막으로 받은 결과를 쓴다
        if saved is None:
            raise genrank.GenRankError("저장된 결과 없음")
        return saved