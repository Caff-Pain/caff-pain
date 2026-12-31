from pydantic import BaseModel


# AI에게 물은 질문
class Question(BaseModel):
    text: str
    url: str


# 한 AI의 답변 수와, 낱말이 나온 답변 수
class AiAnswers(BaseModel):
    id: str
    name: str
    answers: int
    caffeine: int
    caffeine_amount: int
    sugar: int
    allergy: int


# 카페인 양을 숫자로 알려 준 답변 수
class AmountCount(BaseModel):
    questions: list[Question]
    answers: int
    amounts: int


# 커피를 물은 답변과 에너지 음료를 물은 답변의 비교
class Compare(BaseModel):
    coffee: AmountCount
    energy: AmountCount


# AI 한 곳이 낸 답변 원문
class AnswerText(BaseModel):
    id: str
    name: str
    text: str


# 질문 하나에 AI마다 낸 답변
class AnswerSet(BaseModel):
    slug: str
    week: str
    question: Question
    answers: list[AnswerText]


# AI 답변 검사 결과
class AnswerCheck(BaseModel):
    week: str
    questions: list[Question]
    ais: list[AiAnswers]
    compare: Compare | None = None
    # 첫 화면에 보여 줄 질문. 답변에 음료 이름이 가장 많이 나온 것
    sample: AnswerSet | None = None
