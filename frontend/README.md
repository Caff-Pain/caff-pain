# Caff-Pain 프론트엔드

오늘 마신 카페인과 당류를 빼고 다음 카페 음료를 골라 주는 서비스의 화면입니다.
React, TypeScript, Tailwind CSS, Vite를 씁니다. AI 추천 데이터 출처: [GenRank.com](https://www.genrank.com)

## 실행

Node.js 20.19 이상 또는 22.12 이상이 필요합니다. 백엔드를 먼저 켭니다.

```bash
npm ci
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다. `npm run typecheck`는 타입과 저장소 README를 검사합니다.

## 빌드

```bash
npm run build
npm run preview
```

http://localhost:5173 에서 배포될 결과를 확인합니다. 빌드할 때 백엔드에서 음료 자료를 받아 페이지마다 내용이 든 HTML, `sitemap.xml`, `robots.txt`를 만들기 때문에 백엔드가 켜져 있어야 합니다. 마지막에 `scripts/check.mjs`가 README와 모든 페이지에 빠진 것이 없는지 확인하고, 빠졌으면 멈춥니다.

`npm run measure`는 만들어진 화면을 크롬으로 열어 가로 넘침, 버튼 크기, 글자 대비를 재고 [`docs/measured.md`](../docs/measured.md)에 적습니다. 크롬을 찾지 못하면 `CHROME_PATH`에 크롬 위치를 적습니다.

| 환경 변수 | 내용 | 넣지 않으면 |
| --- | --- | --- |
| `VITE_API_URL` | 백엔드 주소 | `http://localhost:8000` |
| `VITE_SITE_URL` | 서비스 주소. 검색과 공유에 씁니다 | `http://localhost:5173` |

이 값은 누구나 볼 수 있으니 비밀 키를 넣지 않습니다.

## GenRank.com 데이터

화면은 GenRank를 직접 부르지 않고 백엔드의 `GET /catalog`를 부릅니다. API 키는 백엔드에만 있습니다.

| 백엔드가 부르는 GenRank API v2 | 쓰는 곳 |
| --- | --- |
| `GET /categories/places-cafes/matrix?language=ko&limit=50` | 카페가 나온 AI 답변 수, 측정 주, 추천 순서 |
| `GET /categories/places-cafes/questions?language=ko` | 커피를 물은 질문 고르기 |
| `GET /questions/results?slugs=...&language=ko` | AI 답변 원문에서 낱말 세기 |

AI 추천에 다섯 카페 공식 메뉴의 당류, 카페인, 알레르기 정보를 합쳐, AI가 많이 추천한 카페와 지금 나에게 맞는 음료가 있는 카페가 얼마나 다른지 보여 줍니다.

## 폴더

```
src/
├─ api/          백엔드 통신
├─ components/   여러 화면이 함께 쓰는 틀과 부품
├─ features/
│  ├─ after/     한 잔이 지운 메뉴
│  ├─ answers/   AI가 안 한 말, 질문별 답변
│  ├─ redpen/    AI 답변에 빠진 카페인 적기
│  ├─ auth/      로그인, 회원가입, 체험
│  ├─ catalog/   카페별, 조건별 음료, GenRank 출처, 자료가 없거나 늦을 때의 안내
│  ├─ cup/       오늘의 컵. 차오르고 넘치는 음료와 기울기 센서
│  ├─ home/      첫 화면, 다음 한 잔, AI와 내 컵 비교, 찾은 사실, 추천 순서, 부어 보는 창
│  ├─ log/       날마다 마신 음료 기록과 수정, 삭제
│  ├─ profile/   건강 정보, 목표, 설정, 탈퇴
│  └─ site/      소개, 추천 기준, Q&A, 문의, 약관
└─ lib/          서비스 이름, 메뉴, 페이지별 검색 정보
```
