import httpx
from app.core.config import settings


class GenRankError(Exception):
    pass


# 카테고리의 AI별 언급 횟수 가져오기
def fetch_matrix(category: str) -> dict:
    try:
        res = httpx.get(
            f"https://www.genrank.com/api/v2/categories/{category}/matrix",
            params={"language": "ko", "limit": 50},
            headers={"Authorization": f"Bearer {settings.genrank_api_key}"},
            timeout=10,
        )
        res.raise_for_status()
        return res.json()
    except httpx.HTTPStatusError as e:
        raise GenRankError(str(e.response.status_code)) from None
    except (httpx.HTTPError, ValueError) as e:
        raise GenRankError(type(e).__name__) from None