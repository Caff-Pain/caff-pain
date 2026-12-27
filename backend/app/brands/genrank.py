import httpx
from app.core.config import settings


BASE_URL = "https://www.genrank.com/api/v2"


class GenRankError(Exception):
    pass


# GenRank API 호출. 키와 응답 내용은 오류에 남기지 않는다
def fetch(path: str, **params) -> dict:
    try:
        res = httpx.get(
            f"{BASE_URL}{path}",
            params={"language": "ko", **params},
            headers={"Authorization": f"Bearer {settings.genrank_api_key}"},
            timeout=10,
        )
        res.raise_for_status()
        return res.json()
    except httpx.HTTPStatusError as e:
        raise GenRankError(str(e.response.status_code)) from None
    except (httpx.HTTPError, ValueError) as e:
        raise GenRankError(type(e).__name__) from None


# 카테고리의 AI별 언급 횟수 가져오기
def fetch_matrix(category: str) -> dict:
    return fetch(f"/categories/{category}/matrix", limit=50)


# 카테고리에서 AI에게 물은 질문 가져오기
def fetch_questions(category: str) -> list[dict]:
    return fetch(f"/categories/{category}/questions")["questions"]


# 질문마다 AI가 낸 이번 주 답변 가져오기. 질문 하나가 하루 한도에서 1건이다
def fetch_results(slugs: list[str]) -> list[dict]:
    return fetch("/questions/results", slugs=",".join(slugs))["results"]