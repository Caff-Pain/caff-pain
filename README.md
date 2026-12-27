<p align="center">
  <img src="docs/images/banner.png" alt="아까 마신 거까지. 아까 마신 음료까지 세어서 다음 한 잔을 골라 드려요" width="100%" />
</p>

<p align="center">
  <strong>아까 마신 음료까지 세어서 다음 한 잔을 골라 드려요.</strong>
</p>

<p align="center">
  AI가 추천한 카페의 음료를 오늘 남은 당류와 카페인, 피할 성분으로 걸러 주는 웹 서비스입니다.
</p>

<p align="center">
  <a href="https://caff-pain.vercel.app"><strong>서비스 바로 가기</strong></a>
</p>

| 항목 | 내용 |
| :--- | :--- |
| 서비스 주소 | https://caff-pain.vercel.app |
| 공모전 | GenRank.com 개발·영상 공모전 2027, 개발 트랙 |
| 팀 | Caff-Pain |
| AI 추천 데이터 출처 | [GenRank.com](https://www.genrank.com/ko-kr) |
| 라이선스 | [MIT](LICENSE) |

목차: [서비스 개요](#1-서비스-개요) / [GenRank.com 데이터](#2-genrankcom-데이터) / [실행 방법](#3-실행-방법) / [기술 스택](#4-기술-스택) / [주요 기능](#5-주요-기능) / [아키텍처](#6-아키텍처)

# 1. 서비스 개요

![AI에게 물으면 카페는 알려 주지만 내가 아까 마신 건 모릅니다](docs/images/overview-1.png)

![아까 마신 거까지 반영하면 맞는 조건이 1개인 음료에서 6개인 음료로 바뀝니다](docs/images/overview-2.png)

![첫 화면에서 음료를 누르면 바로 시작합니다](docs/images/overview-3.png)

**누가 쓰나요?** 하루에 카페 음료를 두 잔 이상 마시는 사람, 그리고 당류, 카페인, 알레르기 성분을 살펴야 하는 사람입니다.

**어떻게 쓰나요?**

1. 첫 화면에서 아까 마신 음료를 누릅니다. 로그인하지 않아도 됩니다.
2. 하루 목표에서 남은 당류와 카페인을 봅니다.
3. `아까 마신 거까지 반영하기`를 누르면 여섯 조건에 맞는 순서로 바뀝니다.
4. 마신 음료로 기록하거나, 가까운 매장과 공식 메뉴를 확인합니다.

**여섯 조건**은 당류, 카페인, 알레르기, 온도, 크기, AI 추천입니다. 확인할 수 없는 조건은 맞는 것으로 세지 않습니다.

이 서비스는 음료를 고를 때 참고하는 용도이며, 진단이나 치료를 대신하지 않습니다. 알레르기가 있으면 주문할 때 매장에 다시 확인해야 합니다.

# 2. GenRank.com 데이터

| 쓴 API 경로 | 쓰는 값 | 쓰는 곳 | 코드 |
| :--- | :--- | :--- | :--- |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/matrix?language=ko&limit=50` | 카페마다 언급한 AI 수, 순위, 측정 주 | 추천 순서, 여섯 조건 중 `AI 추천`, 카페별 비교 | [`backend/app/brands`](backend/app/brands) |

- **그대로 보여 주지 않고 비교합니다.** AI가 많이 추천한 카페와, 지금 나에게 맞는 음료가 많은 카페가 어떻게 다른지 보여 줍니다.
- **측정 주와 원본을 함께 보여 줍니다.** 추천 화면에 측정 기간을 적고, 카페마다 GenRank.com의 해당 페이지로 연결합니다.
- **저장하고 새 주로 바꿉니다.** 응답을 한 시간 동안 저장해 쓰고, 그 뒤에는 다시 받습니다. 매일 오전 6시 17분에는 화면을 다시 빌드해 HTML에도 새 측정 주를 반영합니다.
- **연결되지 않아도 멈추지 않습니다.** 마지막으로 받은 결과를 쓰고 1분 뒤 다시 시도합니다.
- **키를 숨깁니다.** API 키는 백엔드의 환경 변수에만 있고, 브라우저나 저장소에는 없습니다.

**음료 자료**는 컴포즈커피, 메가MGC커피, 빽다방, 스타벅스의 공식 메뉴 페이지에서 45개를 직접 옮겼습니다. 음료마다 확인한 날짜와 원본 주소를 [`drinks.json`](backend/app/catalog/drinks.json)에 적었습니다. 카페가 공개하지 않은 값은 0이 아니라 `null`로 두고, 확인한 지 14일이 지난 수치는 맞는 조건으로 세지 않습니다.

# 3. 실행 방법

Python 3.12, Node.js 22.12 이상, Docker가 필요합니다.

```bash
git clone https://github.com/Caff-Pain/caff-pain.git
cd caff-pain
```

**백엔드**

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

`.env`에 아래 값을 채웁니다.

| 이름 | 넣을 값 |
| :--- | :--- |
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

http://localhost:8000/catalog 에서 카페와 음료 자료가 나오면 됩니다.

**프론트엔드**

다른 터미널을 열고 저장소 폴더에서 실행합니다.

```bash
cd frontend
npm ci
npm run dev
```

http://localhost:5173 을 엽니다. 더 자세한 내용은 [백엔드 안내](backend/README.md)와 [프론트엔드 안내](frontend/README.md)에 있습니다.

# 4. 기술 스택

| 구분 | 기술 스택 |
| :--- | :--- |
| Frontend | React 19, TypeScript, React Router, Tailwind CSS, Vite |
| Backend | Python 3.12, FastAPI, SQLAlchemy, Alembic, httpx |
| Database | PostgreSQL 18 |
| API | GenRank.com API v2, 카카오 로그인 API |
| 배포 | Vercel(화면), Railway(백엔드), Neon(DB) |
| CI/CD | GitHub Actions |

# 5. 주요 기능

| 기능 | 내용 |
| :--- | :--- |
| 아까 마신 음료 반영 | 오늘 마신 음료의 당류와 카페인을 하루 목표에서 뺍니다 |
| 여섯 조건 추천 | 맞는 조건이 많은 순서로 보여 주고, 안 맞는 까닭을 함께 적습니다 |
| 알레르기 거르기 | 피할 성분이 들어 있거나, 섞일 수 있거나, 정보가 없는 음료를 뺍니다 |
| 카페 비교 | AI가 언급한 수와 지금 맞는 음료 수를 나란히 보여 줍니다 |
| 카페별, 조건별 페이지 | 카페 4곳과 `우유가 표시되지 않은 음료` 같은 조건마다 따로 주소가 있습니다 |
| 카카오 로그인 | 내 목표와 취향을 저장합니다. 건강 정보는 따로 동의한 사람만 암호화해 저장합니다 |
| 회원 탈퇴 | 저장된 정보를 모두 지우고 카카오 연결을 끊습니다 |

**백엔드 엔드포인트**

| 분류 | 엔드포인트 | 설명 |
| :--- | :--- | :--- |
| Catalog | `GET /catalog` | AI 추천 카페와 음료 자료 조회 |
| Brands | `GET /brands` | GenRank.com의 AI 추천 카페 목록 조회 |
| Auth | `GET /auth/kakao/login` | 카카오 로그인 시작 |
| Auth | `GET /auth/kakao/callback` | 카카오에서 돌아와 일회용 코드 발급 |
| Auth | `POST /auth/exchange` | 일회용 코드를 로그인 토큰으로 교환 |
| Profile | `GET /me/profile` | 내 프로필 조회 |
| Profile | `PUT /me/profile` | 내 프로필 저장 |
| Profile | `DELETE /me` | 회원 탈퇴 |
| Health | `GET /health` | 서버 상태 확인 |

**문제가 생겼을 때**

| 상황 | 동작 |
| :--- | :--- |
| GenRank.com에 연결되지 않음 | 마지막으로 받은 결과를 씁니다. 받은 적이 없으면 오류와 `다시 시도` 버튼을 보여 줍니다 |
| 응답이 느림 | 불러오는 중이라고 알리고, 오래 걸리면 안내를 바꿉니다 |
| 맞는 음료가 없음 | 왜 없는지 알리고 바꿔 볼 조건을 보여 줍니다 |
| 백엔드가 꺼짐 | 카페별 페이지는 빌드할 때 받은 자료로 계속 볼 수 있습니다 |

# 6. 아키텍처

**시스템 아키텍처**

```mermaid
flowchart LR
  user["사용자"]
  dev["GitHub main"]
  subgraph vercel["Vercel"]
    fe["React 화면<br/>페이지별 HTML"]
  end
  subgraph railway["Railway"]
    be["FastAPI"]
    json["drinks.json"]
  end
  kakao["카카오"]
  db[("Neon<br/>PostgreSQL")]
  genrank["GenRank.com API"]

  user --> fe
  fe -->|"자료, 프로필"| be
  be --- json
  be -->|"로그인"| kakao
  be -->|"회원, 암호화한 건강 정보"| db
  be -->|"한 시간마다"| genrank
  dev -->|"검사 통과 후 배포"| vercel
  dev -->|"검사 통과 후 배포"| railway
```

**배포 흐름**

```mermaid
flowchart LR
  pr["PR 만들기"] --> check["GitHub Actions 검사<br/>타입, 빌드, DB, 서버"]
  check -->|"통과"| merge["main에 합치기"]
  merge --> deploy["Vercel, Railway 자동 배포"]
  daily["매일 오전 6시 17분"] --> rebuild["새 GenRank 자료로<br/>화면 다시 빌드"]
```

**ERD**

```mermaid
erDiagram
  users ||--o| user_profiles : "프로필"
  users ||--o{ login_codes : "로그인"
  users {
    int id PK
    bigint kakao_id UK
    varchar nickname
    timestamptz created_at
  }
  user_profiles {
    int user_id PK, FK
    int birth_year
    int weight_kg
    varchar temp
    int max_size_ml
    int sugar_goal_g
    int caffeine_goal_mg
    text health_encrypted
    timestamptz consent_at
    varchar consent_version
  }
  login_codes {
    varchar code_hash PK
    int user_id FK
    timestamptz expires_at
  }
```

**폴더 구조**

```
├── .github
│   └── workflows
│       ├── ci.yml              PR마다 검사
│       └── refresh.yml         매일 화면 다시 빌드
├── backend
│   ├── app
│   │   ├── auth                카카오 로그인, 토큰
│   │   ├── brands              GenRank.com API 연결
│   │   │   ├── genrank.py
│   │   │   ├── router.py
│   │   │   ├── schemas.py
│   │   │   └── service.py
│   │   ├── catalog             카페와 음료 자료
│   │   │   ├── drinks.json
│   │   │   ├── router.py
│   │   │   ├── schemas.py
│   │   │   └── service.py
│   │   ├── core                설정, DB 연결
│   │   ├── profile             프로필, 건강 정보 암호화, 탈퇴
│   │   └── main.py
│   ├── migrations              DB 테이블 변경 기록
│   ├── compose.yml             로컬 PostgreSQL
│   └── requirements.txt
├── docs
│   └── images                  README 그림
├── frontend
│   ├── public                  아이콘, 공유 그림
│   ├── scripts
│   │   └── prerender.mjs       페이지별 HTML, 사이트맵 만들기
│   └── src
│       ├── api                 백엔드 요청
│       ├── components          공통 화면 조각
│       ├── features
│       │   ├── auth            로그인, 회원가입
│       │   ├── catalog         카페별, 조건별 음료
│       │   ├── profile         설정, 건강 정보, 탈퇴
│       │   ├── recommend       여섯 조건 계산, 추천 화면
│       │   └── site            소개, Q&A, 문의, 약관
│       └── lib                 서비스 이름, 페이지별 검색 정보
├── LICENSE
└── README.md
```

처음에는 저장소 두 개로 개발하고 커밋 기록을 살려 합쳤습니다. 합치기 전의 ISSUE와 PR은 [FE-React](https://github.com/Caff-Pain/FE-React)와 [BE-FastAPI](https://github.com/Caff-Pain/BE-FastAPI)에서 볼 수 있습니다.

문의: caffpain.team@gmail.com
