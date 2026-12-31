import logging
import re
import time
from threading import Lock
from app.answers.schemas import (
    AiAnswers,
    AmountCount,
    AnswerCheck,
    AnswerSet,
    AnswerText,
    Compare,
    Question,
)
from app.brands import genrank


log = logging.getLogger("uvicorn.error")

CATEGORY = "places-cafes"        # 카페 및 베이커리
COFFEE_PRODUCTS = "products-food-coffee"         # 커피
ENERGY_DRINKS = "products-food-energy-drinks"    # 에너지 및 스포츠 음료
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

# "카페인 100mg", "100mg의 카페인"처럼 카페인 바로 옆에 적은 양. "카페인, 타우린 1000mg"은 세지 않는다
AMOUNT = re.compile(
    r"카페인[^,타]{0,12}?\d[\d.,]*\s?(?:mg|㎎)|\d[\d.,]*\s?(?:mg|㎎)[^,]{0,4}카페인",
    re.IGNORECASE,
)
DAILY = re.compile("하루|일일|1일|권고|권장")      # 하루 권고량은 음료에 든 양이 아니다
SENTENCE = re.compile(r"\n|(?<=[.!?])\s")
DRINK = re.compile(r"아메리카노|라떼|콜드\s?브루|아이스티|원조커피")

lock = Lock()
saved: AnswerCheck | None = None
sets: list[AnswerSet] = []
next_fetch = 0.0


# 답변을 물은 질문 옮기기
def question_of(result: dict) -> Question:
    return Question(
        text=result["question"]["text"],
        url=f"https://www.genrank.com/ko-kr/q/{result['question']['slug']}",
    )


# 카테고리의 질문을 골라 이번 주 답변 받기. 한 번에 5개씩 묻는다
def load(category: str, wanted: re.Pattern | None = None) -> list[dict]:
    slugs = [
        q["slug"]
        for q in genrank.fetch_questions(category)
        if q["status"] == "active" and (wanted is None or wanted.search(q["text"]))
    ]
    return [r for i in range(0, len(slugs), 5) for r in genrank.fetch_results(slugs[i : i + 5])]


# 음료에 든 카페인 양을 숫자로 말한 답변인지
def says_amount(text: str) -> bool:
    return any(AMOUNT.search(s) and not DAILY.search(s) for s in SENTENCE.split(text))


# 카페인 양을 알려 준 답변 세기. 카페인을 직접 물은 질문은 뺀다
def count_amounts(results: list[dict]) -> AmountCount:
    asked = [r for r in results if "카페인" not in r["question"]["text"]]
    texts = [a["response_text"] for r in asked for a in r["responses"] if a["status"] == "ok"]
    return AmountCount(
        questions=[question_of(r) for r in asked],
        answers=len(texts),
        amounts=sum(says_amount(t) for t in texts),
    )


# 질문 하나의 답변 원문 옮기기
def set_of(result: dict) -> AnswerSet:
    names = {m["model_id"]: m["name"] for m in result["models"]}
    return AnswerSet(
        slug=result["question"]["slug"],
        week=result["week_start"],
        question=question_of(result),
        answers=[
            AnswerText(id=a["model_id"], name=names[a["model_id"]], text=a["response_text"])
            for a in result["responses"]
            if a["status"] == "ok" and a["response_text"] and a["model_id"] in names
        ],
    )


# 답변에 음료 이름이 나온 횟수
def count_drinks(answer_set: AnswerSet) -> int:
    return sum(len(DRINK.findall(a.text)) for a in answer_set.answers)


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
        questions=[question_of(r) for r in results],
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
    global saved, sets, next_fetch
    with lock:
        now = time.monotonic()
        if now >= next_fetch:
            try:
                cafes = load(CATEGORY, COFFEE)
                saved = check(cafes)
                sets = [set_of(r) for r in cafes]
                saved.sample = max(sets, key=count_drinks)
                saved.compare = Compare(
                    coffee=count_amounts(cafes + load(COFFEE_PRODUCTS)),
                    energy=count_amounts(load(ENERGY_DRINKS)),
                )
                next_fetch = now + FRESH_SECONDS
            except (genrank.GenRankError, KeyError, TypeError, ValueError) as e:
                log.warning("AI 답변 조회 실패: %s %s", type(e).__name__, e)
                next_fetch = now + RETRY_SECONDS
        return saved


# 카페를 물은 질문마다 AI 6곳이 낸 답변
def get_answer_sets() -> list[AnswerSet]:
    get_answers()
    return sets
