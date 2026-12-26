# 아까 마신 거까지 (백엔드)

FastAPI와 PostgreSQL을 씁니다.

## 실행

Python 3.12와 Docker가 필요합니다. `.env.example`을 `.env`로 복사하고 값을 채운 뒤 실행합니다.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
docker compose up -d
alembic upgrade head
uvicorn app.main:app --reload
```

http://localhost:8000/docs 에서 API를 확인합니다.

## 환경 변수

| 이름 | 내용 |
| --- | --- |
| `POSTGRES_PASSWORD` | DB 비밀번호 |
| `KAKAO_REST_API_KEY`, `KAKAO_CLIENT_SECRET`, `KAKAO_ADMIN_KEY` | 카카오 로그인과 연결 끊기 |
| `KAKAO_REDIRECT_URI` | 카카오 로그인 뒤 돌아올 주소 |
| `JWT_SECRET` | 로그인 토큰을 만드는 키 |
| `HEALTH_KEY` | 건강 정보를 암호화하는 키 |
| `GENRANK_API_KEY` | GenRank.com API 키 |
| `FRONTEND_URL` | 프론트엔드 주소. 넣지 않으면 `http://localhost:5173` |

값은 `.env`에만 두고 저장소에 올리지 않습니다.

## API

| 경로 | 내용 |
| --- | --- |
| `GET /catalog` | AI 추천 카페와 음료 자료 |
| `GET /brands` | GenRank의 AI 추천 카페 목록 |
| `GET /auth/kakao/login`, `GET /auth/kakao/callback`, `POST /auth/exchange` | 카카오 로그인 |
| `GET /me/profile`, `PUT /me/profile` | 프로필 조회와 저장 |
| `DELETE /me` | 회원 탈퇴 |

## 쓴 GenRank.com API

`GET https://www.genrank.com/api/v2/categories/places-cafes/matrix?language=ko&limit=50`

응답의 `rows[].cells[].mentions`가 1 이상인 AI 수를 카페마다 셉니다. 결과는 한 시간 동안 다시 쓰고, 실패하면 1분 뒤 다시 시도합니다. 코드는 `app/brands`에 있습니다.
