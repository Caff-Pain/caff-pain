# Caff-Pain 백엔드

FastAPI와 PostgreSQL을 씁니다.

## 실행

Python 3.12와 Docker가 필요합니다.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

`.env`에 아래 값을 채운 뒤 실행합니다. 값은 `.env`에만 두고 저장소에 올리지 않습니다.

| 이름 | 넣을 값 |
| --- | --- |
| `GENRANK_API_KEY` | GenRank.com에서 발급받은 API 키 |
| `POSTGRES_PASSWORD` | 로컬 DB에 쓸 비밀번호. 원하는 값을 정합니다 |
| `KAKAO_REST_API_KEY`, `KAKAO_CLIENT_SECRET`, `KAKAO_ADMIN_KEY` | 카카오 개발자 콘솔의 앱 키. 로그인을 쓰지 않으면 `none`을 넣습니다 |
| `KAKAO_REDIRECT_URI` | `http://localhost:8000/auth/kakao/callback` |
| `FRONTEND_URL` | `http://localhost:5173` |
| `JWT_SECRET` | `python -c "import secrets; print(secrets.token_urlsafe(48))"`의 결과 |
| `HEALTH_KEY` | `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`의 결과 |

```bash
docker compose up -d
alembic upgrade head
uvicorn app.main:app --reload
```

http://localhost:8000/docs 에서 API를 확인합니다.

## API

| 경로 | 내용 |
| --- | --- |
| `GET /catalog` | AI 추천 카페, 음료 자료, AI 답변 검사 결과 |
| `GET /answers` | 카페를 물은 질문과 AI 6곳의 답변 원문 |
| `GET /brands` | GenRank의 AI 추천 카페 목록 |
| `GET /auth/kakao/login`, `GET /auth/kakao/callback`, `POST /auth/exchange` | 카카오 로그인 |
| `GET /me/profile`, `PUT /me/profile` | 프로필 조회와 저장 |
| `DELETE /me` | 회원 탈퇴 |
| `GET /health` | 서버 상태 확인 |

## 쓴 GenRank.com API

| 경로 | 쓰는 곳 | 다시 받는 때 |
| --- | --- | --- |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/matrix?language=ko&limit=50` | `app/brands`: 카페마다 `mentions`가 1 이상인 AI 수 | 한 시간 |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/questions?language=ko` | `app/answers`: 커피를 물은 질문 고르기. `products-food-coffee`, `products-food-energy-drinks`도 같은 경로로 받음 | 하루 |
| `GET https://www.genrank.com/api/v2/questions/results?slugs=...&language=ko` | `app/answers`: AI 답변 원문에서 낱말과 카페인 양 세기 | 하루 |

실패하면 마지막으로 받은 결과를 쓰고, 언급 수는 1분 뒤, 답변은 한 시간 뒤 다시 시도합니다.
