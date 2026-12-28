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

목차: [서비스 개요](#1-서비스-개요) / [GenRank.com 데이터](#2-genrankcom-데이터) / [실행 방법](#3-실행-방법) / [기술 스택](#4-기술-스택) / [주요 기능](#5-주요-기능) / [디자인](#6-디자인) / [아키텍처](#7-아키텍처)

# 1. 서비스 개요

![AI에게 물으면 카페는 알려 주지만 내가 아까 마신 건 모릅니다](docs/images/overview-1.png)

![아까 마신 거까지 반영하면 맞는 조건이 1개인 음료에서 6개인 음료로 바뀝니다](docs/images/overview-2.png)

![첫 화면에서 음료를 누르면 바로 시작합니다](docs/images/overview-3.png)

## 오늘의 컵

![첫 화면에서 다음 잔을 부으면 컵이 넘치고, 휴대폰을 기울이면 화면 속 음료가 출렁입니다](docs/images/cup.png)

하루 목표를 컵 하나로 바꿨습니다. 아까 마신 음료를 누르면 컵이 차고, 다음 잔을 부으면 넘치는지 바로 보입니다. [휴대폰 화면을 컵으로 쓰기](https://caff-pain.vercel.app/cup)를 누르면 화면에 꽉 찬 컵이 나오고, 휴대폰을 기울이면 수면이 수평을 지키며 출렁입니다.

| 다음 잔 | 고르는 방법 |
| :--- | :--- |
| 같은 걸로 한 잔 더 | 방금 마신 음료를 한 번 더 붓습니다 |
| AI가 말한 카페 | GenRank.com에서 AI가 많이 언급한 카페부터, 부으면 넘치는 음료를 찾습니다 |
| 아직 들어가는 음료 | 같은 순서로 보면서 하루 목표 안에 들어오는 음료를 찾습니다 |

- **두 물결 선**: 한 컵에 카페인(갈색)과 당류(주황)가 저마다 바닥에서부터 찹니다. 물결 선이 각자 찬 높이이고, 점선이 하루 목표입니다. 겹치거나 높이가 비슷해도 물결의 모양과 색이 달라 두 선이 보입니다. 마신 양과 하루 목표는 컵 바로 아래에 `카페인 176.5/200 mg`처럼 적습니다.
- **높이**: 하루 목표를 얼마나 썼는지입니다. 음료의 부피가 아닙니다. 계산 코드는 [`fill.ts`](frontend/src/features/cup/fill.ts)에 있습니다.
- **기기 기능**: 기울기 센서([`useTilt.ts`](frontend/src/features/cup/useTilt.ts))로 수면을 기울이고, 목표를 넘으면 진동으로 알립니다. 진동은 지원하는 기기에서만 울립니다. 기울기는 저장하거나 보내지 않습니다. 컴퓨터에서는 마우스를 좌우로 옮기면 기웁니다.
- **아이폰**: `휴대폰을 기울여 보기`를 누르고 허용해야 기울기를 읽을 수 있습니다. 허용하지 않아도 컵은 그대로 쓸 수 있습니다.
- **다시 여는 때**: 마신 것으로 기록하면 그날 하루 컵이 그대로 남아, 카페에 다시 갔을 때 남은 자리를 먼저 봅니다.

## AI가 안 한 말

![AI 답변 24개에 카페인 양, 당류, 알레르기 이야기는 한 번도 없었습니다](docs/images/answers.png)

AI에게 카페를 물으면 어디가 맛있는지는 말해 줍니다. 두 번째 잔을 고를 때 필요한 말도 해 주는지, GenRank.com이 공개한 답변 원문을 읽고 세었습니다.

| 답변에서 찾은 말 | 나온 답변 |
| :--- | :--- |
| 카페인이라는 말 | 24개 중 5개 |
| 카페인 양(mg) | 24개 중 0개 |
| 당류 | 24개 중 0개 |
| 알레르기 | 24개 중 0개 |

- **센 방법**: 2026.12.27 주에 커피를 물은 질문 4개([순위](https://www.genrank.com/ko-kr/q/cafes-best-general), [저가 커피](https://www.genrank.com/ko-kr/q/cafes-transactional-general), [프리미엄](https://www.genrank.com/ko-kr/q/cafes-best-general-2), [스페셜티](https://www.genrank.com/ko-kr/q/cafes-best-general-7))에 AI 6곳이 낸 답변 24개를 대상으로 했습니다. 찾은 낱말은 [`answers/service.py`](backend/app/answers/service.py)에 있습니다.
- **AI마다 말하는 카페가 다릅니다.** 라떼 한 잔 뒤에 음료가 가장 많이 남는 카페는 스타벅스(57개 중 20개)인데, 최근 4주 ChatGPT 답변에는 스타벅스가 한 번도 나오지 않았습니다.
- **내가 쓰는 AI로 보기**: ChatGPT, 네이버, Claude처럼 평소 쓰는 AI를 고르면, 그 AI가 자주 말한 카페를 따라갔을 때 두 번째 잔이 몇 개 남는지 보여 줍니다.
- **보기**: [AI가 안 한 말](https://caff-pain.vercel.app/answers). 화면의 숫자는 매주 새 답변으로 다시 셉니다.

## 한 잔이 지운 메뉴

![스타벅스 카페 라떼를 마시면 57개 중 20개, 메가MGC커피 카페라떼를 마시면 4개가 남습니다](docs/images/after-cup.png)

메뉴판에서 마신 음료를 누르면, 그 한 잔 때문에 하루 목표를 넘게 된 음료에 줄이 그어집니다. GenRank.com의 AI 언급 수와 다섯 카페의 공식 수치를 함께 놓고 찾은 결과입니다.

| 따뜻한 카페라떼 한 잔 | 언급한 AI | 카페인 | 당류 | 컵 | 더 마실 수 있는 음료 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 컴포즈커피 | 6곳 중 6곳 | 247.8 mg | 13.5 g | 591 mL | 57개 중 4개 |
| 메가MGC커피 | 6곳 중 6곳 | 236 mg | 13.8 g | 591 mL | 57개 중 4개 |
| 투썸플레이스 | 6곳 중 6곳 | 186 mg | 12 g | 355 mL | 57개 중 11개 |
| 빽다방 | 6곳 중 6곳 | 152 mg | 9 g | 510 mL | 57개 중 13개 |
| 스타벅스 | 6곳 중 5곳 | 75 mg | 16 g | 355 mL | 57개 중 20개 |

- **AI가 많이 언급한 카페가 두 번째 잔을 고르기 쉬운 카페는 아닙니다.** 한 잔만으로 하루 목표를 넘는 음료는 메가MGC커피가 11개 중 7개, 스타벅스가 11개 중 0개입니다.
- **계산 기준**: 하루 목표를 당류 50 g, 카페인 200 mg으로 정한 예시입니다. 화면에서 카페인 목표를 100~400 mg으로 바꿔 볼 수 있습니다. 카페마다 컵 크기가 다르고, 메뉴 전체가 아니라 옮겨 적은 57개로 계산했습니다. 수치를 공개하지 않은 음료 4개는 남은 음료로 세지 않습니다.
- **기준일**: GenRank.com 2026.12.06~2026.12.27 주 측정, 음료 수치 2026.12.27~28 확인. 화면의 숫자는 새 자료를 받으면 다시 계산합니다.
- **보기**: [메뉴판](https://caff-pain.vercel.app/after) / [메가MGC커피 카페라떼 한 잔을 마시면](https://caff-pain.vercel.app/after/mega-04) / 계산 코드 [`after.ts`](frontend/src/features/after/after.ts)

**누가 쓰나요?** 하루에 카페 음료를 두 잔 이상 마시는 사람, 그리고 당류, 카페인, 알레르기 성분을 살펴야 하는 사람입니다.

**어떻게 쓰나요?**

1. 첫 화면에서 아까 마신 음료를 누르고, 다음 잔을 부어 봅니다. 로그인하지 않아도 됩니다.
2. `맞는 다음 잔 찾기`를 눌러 하루 목표에서 남은 당류와 카페인을 봅니다.
3. 마신 만큼 뺀 결과가 여섯 조건에 맞는 순서로 바로 나옵니다. 카페를 누르면 그 카페에서 가장 잘 맞는 음료를 봅니다.
4. `주문할 때 보여 주기`를 눌러 매장 직원에게 음료와 피할 성분을 보여 줍니다. 가까운 매장과 공식 메뉴도 이어서 볼 수 있습니다.
5. `이걸 마셨어요`를 누르면 남은 양이 바뀌고, 그다음 한 잔이 나옵니다.

**왜 다시 오나요?** 로그인하지 않아도 지난 7일 기록이 이 기기에 남고, 최근에 마신 음료가 첫 화면에 먼저 나옵니다. GenRank.com에 새 측정이 나오면 지난번과 언급 수가 달라진 카페를 알려 줍니다.

**여섯 조건**은 당류, 카페인, 알레르기, 온도, 크기, AI 추천입니다. 확인할 수 없는 조건은 맞는 것으로 세지 않습니다.

이 서비스는 음료를 고를 때 참고하는 용도이며, 진단이나 치료를 대신하지 않습니다. 알레르기가 있으면 주문할 때 매장에 다시 확인해야 합니다.

# 2. GenRank.com 데이터

| 쓴 API 경로 | 쓰는 값 | 쓰는 곳 | 코드 |
| :--- | :--- | :--- | :--- |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/matrix?language=ko&limit=50` | 카페 이름, AI마다 언급한 횟수, 측정 주 | 오늘의 컵의 다음 잔, 추천 순서, 여섯 조건 중 `AI 추천`, 한 잔이 지운 메뉴, 카페별 비교, 내가 쓰는 AI, 지난번과 달라진 카페 | [`backend/app/brands`](backend/app/brands) |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/questions?language=ko` | 카페를 물은 질문 | 커피를 물은 질문 고르기 | [`backend/app/answers`](backend/app/answers) |
| `GET https://www.genrank.com/api/v2/questions/results?slugs=...&language=ko` | AI 6곳의 답변 원문 | AI가 안 한 말 | [`backend/app/answers`](backend/app/answers) |

- **그대로 보여 주지 않고 비교합니다.** AI가 많이 추천한 카페와, 지금 나에게 맞는 음료가 많은 카페가 어떻게 다른지 보여 줍니다.
- **측정 주와 원본을 함께 보여 줍니다.** 추천 화면에 측정 기간을 적고, 카페마다 GenRank.com의 해당 페이지로 연결합니다.
- **저장하고 새 주로 바꿉니다.** 언급 수는 한 시간, 답변 원문은 하루 동안 저장해 쓰고 그 뒤에는 다시 받습니다. 매일 오전 6시 17분에는 화면을 다시 빌드해 HTML에도 새 측정 주를 반영합니다.
- **연결되지 않아도 멈추지 않습니다.** 마지막으로 받은 결과를 쓰고 1분 뒤 다시 시도합니다.
- **키를 숨깁니다.** API 키는 백엔드의 환경 변수에만 있고, 브라우저나 저장소에는 없습니다.

**음료 자료**는 컴포즈커피, 투썸플레이스, 메가MGC커피, 빽다방, 스타벅스의 공식 자료에서 57개를 직접 옮겼습니다. 음료마다 확인한 날짜와 원본 주소를 [`drinks.json`](backend/app/catalog/drinks.json)에 적었습니다. 카페가 공개하지 않은 값은 0이 아니라 `null`로 두고, 확인한 지 14일이 넘은 수치로 고를 때는 며칠 지났는지와 매장에 확인하라는 안내를 추천 결과와 주문 화면에 함께 띄웁니다.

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
| 오늘의 컵 | 마신 음료만큼 컵이 차고, 다음 잔을 부어 넘치는지 봅니다. 휴대폰을 기울이면 출렁입니다 |
| 아까 마신 음료 반영 | 오늘 마신 음료의 당류와 카페인을 하루 목표에서 뺍니다 |
| AI가 안 한 말 | AI 답변 원문에서 카페인, 당류, 알레르기를 말한 답변을 세고, 내가 쓰는 AI로 비교합니다 |
| 한 잔이 지운 메뉴 | 첫 잔을 누르면 못 마시게 된 음료를 지웁니다. 음료마다 공유할 수 있는 주소가 있습니다 |
| 여섯 조건 추천 | 맞는 조건이 많은 순서로 보여 주고, 안 맞는 까닭을 함께 적습니다 |
| 알레르기 거르기 | 피할 성분이 들어 있거나, 섞일 수 있거나, 정보가 없는 음료를 뺍니다 |
| 카페 비교 | AI가 언급한 수와 지금 맞는 음료 수를 나란히 보여 줍니다 |
| 주문할 때 보여 주기 | 음료, 온도, 크기와 피할 성분을 큰 글자로 보여 줍니다 |
| 지난 7일 기록 | 날마다 마신 당류와 카페인을 하루 목표와 비교합니다. 서버로 보내지 않고 이 기기에만 저장합니다 |
| 카페별, 조건별 페이지 | 카페 5곳과 `우유가 표시되지 않은 음료` 같은 조건마다 따로 주소가 있습니다 |
| 카카오 로그인 | 내 목표와 취향을 저장합니다. 건강 정보는 따로 동의한 사람만 암호화해 저장합니다 |
| 회원 탈퇴 | 저장된 정보를 모두 지우고 카카오 연결을 끊습니다 |

**화면과 코드**

| 볼 것 | 주소 | 코드 |
| :--- | :--- | :--- |
| 다음 잔을 부어 넘치는지 보기 | [첫 화면](https://caff-pain.vercel.app) | [`QuickStart.tsx`](frontend/src/features/recommend/QuickStart.tsx) |
| 휴대폰을 기울이면 출렁이는 컵 | [/cup](https://caff-pain.vercel.app/cup) | [`features/cup`](frontend/src/features/cup) |
| AI 답변 원문에서 찾은 사실 | [/answers](https://caff-pain.vercel.app/answers) | [`answers/service.py`](backend/app/answers/service.py) |
| 음료마다 따로 열리는 주소 | [/after/mega-04](https://caff-pain.vercel.app/after/mega-04) | [`seo.ts`](frontend/src/lib/seo.ts) |
| 주소마다 다른 제목, 설명, 공유 그림과 첫 HTML | 모든 공개 페이지 72개 | [`prerender.mjs`](frontend/scripts/prerender.mjs) |

**백엔드 엔드포인트**

| 분류 | 엔드포인트 | 설명 |
| :--- | :--- | :--- |
| Catalog | `GET /catalog` | AI 추천 카페, 음료 자료, AI 답변 검사 결과 조회 |
| Brands | `GET /brands` | GenRank.com의 AI 추천 카페 목록 조회 |
| Auth | `GET /auth/kakao/login` | 카카오 로그인 시작 |
| Auth | `GET /auth/kakao/callback` | 카카오에서 돌아와 일회용 코드 발급 |
| Auth | `POST /auth/exchange` | 일회용 코드를 로그인 토큰으로 교환 |
| Profile | `GET /me/profile` | 내 프로필 조회 |
| Profile | `PUT /me/profile` | 내 프로필 저장 |
| Profile | `DELETE /me` | 회원 탈퇴 |
| Health | `GET /health` | 서버 상태 확인 |

**문제가 생겼을 때**

![새 자료를 받지 못했을 때, 결과가 비었을 때, 찾는 음료가 없을 때의 화면](docs/images/states.png)

| 상황 | 화면에서 알려 주는 것 | 코드 |
| :--- | :--- | :--- |
| 새 자료를 받지 못함 | 저장해 둔 측정 주를 밝히고 그 자료를 보여 줍니다. `다시 시도` 버튼이 있습니다 | [`CatalogStatus.tsx`](frontend/src/features/catalog/CatalogStatus.tsx) |
| 저장된 자료도 없음 | 오류 문구와 `다시 시도` 버튼을 보여 줍니다 | [`CatalogContext.tsx`](frontend/src/features/catalog/CatalogContext.tsx) |
| 응답이 4초 넘게 걸림 | 오래 걸리고 있다고 알리고, 저장해 둔 자료가 있으면 먼저 보여 줍니다 | [`CatalogContext.tsx`](frontend/src/features/catalog/CatalogContext.tsx) |
| GenRank.com 결과가 비었음 | 보여 드릴 카페가 없다고 알리고 `다시 확인` 버튼을 보여 줍니다 | [`CatalogContext.tsx`](frontend/src/features/catalog/CatalogContext.tsx) |
| AI 답변을 받지 못함 | 아직 받지 못했다고 알리고, 음료 추천은 그대로 쓸 수 있습니다 | [`AnswersPage.tsx`](frontend/src/features/answers/AnswersPage.tsx) |
| 오늘 마신 음료가 없음 | 빈 컵과 함께 `아직 비어 있어요`라고 알리고, 부어 볼 음료를 보여 줍니다 | [`CupPage.tsx`](frontend/src/features/cup/CupPage.tsx) |
| 기울기를 읽지 못함 | 까닭과 다시 켜는 방법을 알리고, 컵은 그대로 쓸 수 있습니다 | [`CupPage.tsx`](frontend/src/features/cup/CupPage.tsx) |
| 찾는 음료가 없음 | 전체 음료로 돌아가거나 없는 음료를 알려 줄 수 있습니다 | [`DrinkSearch.tsx`](frontend/src/features/catalog/DrinkSearch.tsx) |
| 추천할 음료가 없음 | 까닭을 알리고 카페별 음료나 설정으로 연결합니다 | [`NoResult.tsx`](frontend/src/features/recommend/NoResult.tsx) |
| GenRank.com API 오류 | 백엔드가 마지막으로 받은 결과를 쓰고 1분 뒤 다시 시도합니다 | [`service.py`](backend/app/brands/service.py) |

# 6. 디자인

![휴대폰에서 음료를 누르고, 맞는 음료를 보고, 주문할 때 보여 주고, 지난 7일을 돌아보는 화면](docs/images/mobile.png)

카페에서 줄을 서 있는 동안 휴대폰으로 쓰는 화면이라, 카페에서 보는 물건으로 화면을 만들었습니다.

| 카페의 물건 | 화면 | 그렇게 만든 까닭 |
| :--- | :--- | :--- |
| 컵 | 마신 만큼 차오르고, 하루 목표를 넘으면 넘칩니다 | 카페인과 당류를 몰라도 한 잔 더 마실 자리가 있는지 보입니다 |
| 메뉴판 | 마신 음료 때문에 못 고르게 된 메뉴에 줄을 긋습니다 | 숫자를 읽지 않아도 줄어든 만큼이 보입니다 |
| 영수증 | 오늘 마신 음료가 한 줄씩 늘어납니다 | 무엇 때문에 남은 양이 줄었는지 알 수 있습니다 |
| 주문서 | 음료와 피할 성분을 큰 글자로 보여 줍니다 | 직원에게 휴대폰을 그대로 보여 줄 수 있습니다 |

**첫 화면**: `아까 뭐 마셨어요?` 하나만 묻습니다. 음료를 누르면 컵이 차고, 같은 자리에서 다음 잔을 묻습니다. 고른 음료는 위쪽 차례에 계속 보이고, 누르면 돌아가서 바꿉니다. 추천 화면은 `마신 음료`, `맞는 다음 잔`, `지난 7일`로 나눴고, 음료를 넣으면 `마신 음료`에서 방금 넣은 음료와 남은 양을 보여 줍니다. 컴퓨터에서는 배너의 아래쪽이 음료 표면처럼 물결 모양입니다. 머리말은 흰색이라 화면을 내려도 배너나 메뉴판과 구분됩니다.

**정보의 순서**: 맞는 조건 수, 음료, 여섯 조건, 다음에 할 일 순서로 놓았습니다. 여섯 조건이 모두 맞을 때만 결과의 바탕이 주황색으로 바뀝니다.

**색**: 로고의 커피와 반창고에서 가져왔습니다. 값은 [`index.css`](frontend/src/index.css) 한곳에 있습니다.

| 이름 | 값 | 쓰는 곳 |
| :--- | :--- | :--- |
| espresso | `#24130e` | 글자, 메뉴판 |
| honey | `#ffc83d` | 첫 화면 배너, 주문서, 메뉴판에 남은 음료 |
| tangerine | `#ff7a45` | 맞는 조건, 지우는 줄, 중요한 버튼 |
| butter | `#fff1c9` | 영수증, 아직 다 맞지 않은 결과 |
| mocha | `#6b4636` | 보조 글자, 카페인 막대 |
| rust | `#a83a12` | 목표를 넘음, 맞지 않은 조건 |

**글꼴과 여백**: 글꼴은 Gothic A1 하나만 쓰고 굵기와 크기로 구분합니다. 맞는 조건 수는 72px 이상으로 가장 크게 씁니다. 항목은 상자로 나누지 않고 선과 여백으로 구분합니다.

**휴대폰**: 첫 화면과 오늘의 컵은 스크롤하지 않고 한 화면에서 쓰도록 맞추고, 나머지 화면은 메뉴에서 엽니다. 내용이 많은 화면은 길게 내리지 않고 손가락으로 옆으로 넘깁니다([`Slides.tsx`](frontend/src/components/ui/Slides.tsx)). 위의 이름이나 화살표를 눌러도 넘어갑니다. 너비 320px, 390px, 1280px에서 가로로 넘치지 않는지 확인했습니다. 버튼 높이는 44px 이상으로 하고, 메뉴판은 한 카페씩 나눠 봅니다.

**접근성**: 주요 글자와 바탕의 명암비는 6.4:1 이상입니다. 맞음과 맞지 않음은 색뿐 아니라 모양과 읽어 주는 글로도 구분합니다. 움직임을 줄이도록 설정한 기기에서는 위치가 바뀌는 움직임과 컵의 출렁임을 끕니다. 컵이 찬 정도는 늘 글로도 적습니다.

# 7. 아키텍처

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
│   │   ├── answers             AI 답변에서 낱말 세기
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
│       │   ├── after           한 잔이 지운 메뉴
│       │   ├── answers         AI가 안 한 말
│       │   ├── auth            로그인, 회원가입
│       │   ├── catalog         카페별, 조건별 음료
│       │   ├── cup             오늘의 컵, 기울기 센서
│       │   ├── profile         설정, 건강 정보, 탈퇴
│       │   ├── recommend       여섯 조건 계산, 추천 화면, 7일 기록
│       │   └── site            소개, Q&A, 문의, 약관
│       └── lib                 서비스 이름, 페이지별 검색 정보
├── LICENSE
└── README.md
```

처음에는 저장소 두 개로 개발하고 커밋 기록을 살려 합쳤습니다. 합치기 전의 ISSUE와 PR은 [FE-React](https://github.com/Caff-Pain/FE-React)와 [BE-FastAPI](https://github.com/Caff-Pain/BE-FastAPI)에서 볼 수 있습니다.

문의: caffpain.team@gmail.com
