from fastapi import APIRouter
from app.answers.schemas import AnswerSet
from app.answers.service import get_answer_sets


# Answers 라우터
router = APIRouter(prefix="/answers", tags=["answers"])


# 카페를 물은 질문과 AI 답변 원문 조회 엔드포인트
@router.get("")
def read_answers() -> list[AnswerSet]:
    return get_answer_sets()
