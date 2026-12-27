import logging
import re
import time
from threading import Lock
from app.answers.schemas import AiAnswers, AnswerCheck, Question
from app.brands import genrank


log = logging.getLogger("uvicorn.error")

CATEGORY = "places-cafes"        # 카페 및 베이커리
FRESH_SECONDS = 24 * 60 * 60     # 답변은 일주일에 한 번 바뀐다
RETRY_SECONDS = 60 * 60          # 답변을 읽을 때마다 하루 한도를 여러 건 쓴다

# 빵집을 물은 질문은 빼고 커피를 물은 질문만 본다
COFFEE = re.compile("커피|카페 프랜차이즈")

# 답변에서 찾는 낱말
WORDS = {
    "caffeine": re.compile("카페인"),
    "caffeine_amount": re.compile(r"\d\s*(?:mg|㎎|밀리그램)", re.IGNORECASE),
    "sugar": re.compile(r"당류|저당|무가당|설탕|제로\s?슈[거가]|당\s?함량"),
    "allergy": re.compile("알레르기|알러지|유당|락토프리"),
}

lock = Lock()
saved: AnswerCheck | None = None
next_fetch = 0.0


# AI마다 답변 수와 낱말이 나온 답변 수 세기
def check(results: list[dict]) -> AnswerCheck:
    names = {m["model_id"]: m["name"] for r in results for m in r["models"]}
    texts: dict[str, list[str]] = {ai: [] for ai in names}
    for result in results:
        for response in result["responses"]:
            if response["status"] == "ok" and response["model_id"] in texts:
                texts[response["model_id"]].append(response["response_text"])
    return AnswerCheck(
        week=max(r["week_start"] for r in results),
        questions=[
            Question(
                text=r["question"]["text"],
                url=f"https://www.genrank.com/ko-kr/q/{r['question']['slug']}",
            )
            for r in results
        ],
        ais=[
            AiAnswers(
                id=ai,
                name=names[ai],
                answers=len(found),
                **{key: sum(bool(word.search(t)) for t in found) for key, word in WORDS.items()},
            )
            for ai, found in texts.items()
        ],
    )


# AI 답변 검사 결과 조회. 받지 못해도 음료 추천은 계속되도록 None을 돌려준다
def get_answers() -> AnswerCheck | None:
    global saved, next_fetch
    with lock:
        now = time.monotonic()
        if now >= next_fetch:
            try:
                slugs = [
                    q["slug"]
                    for q in genrank.fetch_questions(CATEGORY)
                    if q["status"] == "active" and COFFEE.search(q["text"])
                ]
                saved = check(genrank.fetch_results(slugs))
                next_fetch = now + FRESH_SECONDS
            except (genrank.GenRankError, KeyError, TypeError, ValueError) as e:
                log.warning("AI 답변 조회 실패: %s %s", type(e).__name__, e)
                next_fetch = now + RETRY_SECONDS
        return saved