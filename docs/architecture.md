[README로 돌아가기](../README.md)

# 아키텍처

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
│   │   ├── answers             AI 답변에서 낱말 세기, 답변 원문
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
│   ├── design.md               디자인
│   ├── features.md             기능과 찾은 사실
│   ├── architecture.md         아키텍처, ERD, 폴더
│   └── images                  그림
├── frontend
│   ├── public                  아이콘, 공유 그림
│   ├── scripts
│   │   ├── prerender.mjs       페이지별 HTML, 사이트맵 만들기
│   │   └── check.mjs           README와 화면에 빠진 것이 없는지 확인
│   └── src
│       ├── api                 백엔드 요청
│       ├── components          공통 화면 조각
│       ├── features
│       │   ├── after           한 잔이 지운 메뉴
│       │   ├── answers         AI가 안 한 말, 질문별 답변
│       │   ├── redpen          AI 답변에 빠진 카페인 적기
│       │   ├── auth            로그인, 회원가입
│       │   ├── catalog         카페별, 조건별 음료
│       │   ├── cup             오늘의 컵, 기울기 센서
│       │   ├── profile         설정, 건강 정보, 탈퇴
│       │   ├── home            첫 화면, 추천 순서, 부어 보는 창
│       │   ├── log             날마다 마신 음료 기록
│       │   └── site            소개, Q&A, 문의, 약관
│       └── lib                 서비스 이름, 페이지별 검색 정보
├── LICENSE
└── README.md
```

처음에는 저장소 두 개로 개발하고 커밋 기록을 살려 합쳤습니다. 합치기 전의 ISSUE와 PR은 [FE-React](https://github.com/Caff-Pain/FE-React)와 [BE-FastAPI](https://github.com/Caff-Pain/BE-FastAPI)에서 볼 수 있습니다.


## 기술 스택

| 구분 | 기술 스택 |
| :--- | :--- |
| Frontend | React 19, TypeScript, React Router, Tailwind CSS, Vite |
| Backend | Python 3.12, FastAPI, SQLAlchemy, Alembic, httpx |
| Database | PostgreSQL 18 |
| API | GenRank.com API v2, 카카오 로그인 API |
| 배포 | Vercel(화면), Railway(백엔드), Neon(DB) |
| CI/CD | GitHub Actions |
