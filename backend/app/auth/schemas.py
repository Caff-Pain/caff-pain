from pydantic import BaseModel


# 일회용 코드 입력
class CodeIn(BaseModel):
    code: str


# 로그인 토큰 응답
class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
