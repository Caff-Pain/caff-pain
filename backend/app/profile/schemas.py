from datetime import date
from typing import Annotated, Literal
from pydantic import BaseModel, Field, StringConstraints, field_validator


# 식약처 알레르기 유발 식품 표시 대상
Allergen = Literal[
    "우유", "대두", "밀", "땅콩", "호두", "잣", "알류", "복숭아",
    "메밀", "토마토", "아황산류", "새우", "게", "오징어", "고등어", "조개류",
    "굴", "전복", "홍합", "쇠고기", "돼지고기", "닭고기",
]
Diabetes = Literal["none", "pre", "type1", "type2", "gestational", "no_answer"]
Pregnancy = Literal["none", "pregnant", "nursing", "no_answer"]
CaffeineCondition = Literal["고혈압", "부정맥", "위식도 역류 질환", "불면증", "불안 장애"]
Nickname = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=20)
]


# 동의한 경우에만 저장하는 건강 정보
class Health(BaseModel):
    diabetes: Diabetes = "no_answer"
    conditions: list[CaffeineCondition] = Field(default=[], max_length=5)
    pregnancy: Pregnancy = "no_answer"
    allergies: list[Allergen] = Field(default=[], max_length=22)


# 프로필 클래스
class Profile(BaseModel):
    nickname: Nickname
    birth_year: int
    weight_kg: int | None = Field(default=None, ge=20, le=250)
    health_consent: bool = False
    health: Health = Health()
    sugar_goal_g: int | None = Field(default=None, ge=0, le=200)
    caffeine_goal_mg: int | None = Field(default=None, ge=0, le=400)
    temp: Literal["any", "hot", "ice"] = "any"
    max_size_ml: int | None = Field(default=None, ge=100, le=1000)

    # 연도만으로는 생일이 지났는지 몰라 만 14세가 확실한 경우만 허용함
    @field_validator("birth_year")
    @classmethod
    def check_age(cls, v: int) -> int:
        gap = date.today().year - v
        if gap < 15 or gap > 120:
            raise ValueError("만 14세 이상만 가입할 수 있어요")
        return v