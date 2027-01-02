<p align="center">
  <img src="docs/images/banner.png" alt="Caff-Pain" width="100%" />
</p>

**Caff-Pain**은 오늘 마신 카페인과 당류를 컵으로 보여 주고, 남은 만큼에서 다음 음료를 골라 주는 웹 서비스입니다. AI가 추천한 카페의 음료를 하루 목표와 피할 성분으로 거릅니다.

**[서비스 바로 가기](https://caff-pain.vercel.app)** / GenRank.com 개발·영상 공모전 2027 개발 트랙 / 팀 Caff-Pain / AI 추천 데이터 출처 [GenRank.com](https://www.genrank.com/ko-kr)

**누가 쓰나요?** 카페 음료를 하루 두 잔 이상 마시는 사람이, 두 번째 잔을 주문하려고 줄을 서 있을 때 엽니다.

![첫 화면: 왼쪽은 노란 바탕의 큰 컵, 오른쪽 위는 다음 한 잔 디카페인 콜드브루와 주문 버튼, 그 아래는 ChatGPT 답변에 빨간 글씨로 적은 카페인 247.75 mg, 넘쳐요](docs/images/desktop.png)

**무엇이 새로운가요?** AI가 카페를 추천한 글에 **AI가 빠뜨린 카페인을 빨간 글씨로 적고, 그 음료를 내 컵에 부어 봅니다.**

> ChatGPT: 나는 일단 가까운 컴포즈에서 아이스라떼 **[카페인 247.75 mg, 넘쳐요]** 한 잔 마셔보는 걸 추천!

**무엇을 알아냈나요?** AI 6곳의 답변에 이름이 나온 음료 10개 중 **7개는 두 잔만 마셔도 성인 하루 카페인 권고량 400 mg을 넘습니다.** 그 답변들에 카페인 양은 한 번도 나오지 않았습니다.

## 1. 실행 방법

Python 3.12, Node.js 22.12 이상, Docker가 필요합니다. 터미널 두 개를 씁니다.

```bash
git clone https://github.com/Caff-Pain/caff-pain.git
cd caff-pain/backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

`.env`를 열어 값을 채웁니다. GenRank.com API 키는 `GENRANK_API_KEY`에 넣고, 나머지 값은 [백엔드 안내](backend/README.md)의 표를 따릅니다. 그다음 백엔드를 켭니다.

```bash
docker compose up -d
alembic upgrade head
uvicorn app.main:app --reload
```

http://localhost:8000/catalog 에 자료가 나오면 다른 터미널에서 화면을 켭니다.

```bash
cd caff-pain/frontend
npm ci
npm run dev
```

http://localhost:5173 을 엽니다.

## 2. 쓴 GenRank.com API 경로

| 경로 | 쓰는 곳 |
| :--- | :--- |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/matrix?language=ko&limit=50` | 카페가 나온 AI 답변 수, 다음 음료의 추천 순서, 측정 주 |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/questions?language=ko` | 커피를 물은 질문 고르기. 커피(`products-food-coffee`), 에너지 음료(`products-food-energy-drinks`)도 받음 |
| `GET https://www.genrank.com/api/v2/questions/results?slugs=...&language=ko` | AI 6곳의 답변 원문에서 낱말을 세고, 빠진 카페인을 적기 |

언급 수는 한 시간, 답변은 하루 동안 저장해 쓰고 다시 받습니다. 매일 오전 6시 17분에는 화면도 다시 만들어 새 측정 주를 반영합니다. 화면의 AI 답변, 답변 수, 추천 순서, 찾은 사실은 모두 이 응답으로 계산하고, 코드에 적어 둔 답변은 없습니다. 키는 백엔드 환경 변수에만 있습니다. 숫자 옆의 링크를 누르면 GenRank.com의 해당 페이지가 열립니다.

## 3. 느린 응답, 빈 결과, API 오류

세 가지를 [`CatalogContext.tsx`](frontend/src/features/catalog/CatalogContext.tsx)가 확인하고, 안내는 [`DataStates.tsx`](frontend/src/features/catalog/DataStates.tsx)에 모았습니다. 핵심만 줄이면 아래와 같고, 실제 안내는 [/states](https://caff-pain.vercel.app/states)에서 모두 볼 수 있습니다.

```tsx
setTimeout(() => setSlow(true), 4000);                                           // 느린 응답 → SavedNotice
const empty = catalog.brands.length === 0 || catalog.drinks.length === 0;        // 빈 결과 → NoData
loadCatalog().then(setCatalog, (e) => setError(errorText(e)));                   // API 오류 → SavedNotice, LoadError
```

| 상황 | 화면에 나오는 글 | 할 수 있는 일 |
| :--- | :--- | :--- |
| 응답이 4초 넘게 걸림 | 조금 오래 걸리고 있어요 | 저장해 둔 자료 먼저 보기 |
| GenRank.com이나 서버의 API 오류 | 새 자료를 받지 못했어요. 저장해 둔 (측정 주) 자료를 보여 드려요 | `다시 시도` |
| 저장해 둔 자료도 없음 | 서버에 연결하지 못했어요 | `다시 시도` |
| GenRank.com 결과가 비었음 | 지금은 보여 드릴 카페와 음료가 없어요 | `다시 확인` |
| 하루 목표 안에 드는 음료가 없음 | 오늘 남은 목표 안에 드는 음료가 없어요 | 카페별 음료 보기, 다른 음료 검색 |
| 검색 결과가 없음 | 맞는 음료가 없어요 | 전체 음료 보기, 없는 음료 알려 주기 |

![새 자료를 받지 못했을 때, 결과가 비었을 때, 찾는 음료가 없을 때의 화면](docs/images/states.png)

## 4. 고르면 달라지는 결과와 다음 할 일

첫 화면에서 음료나 AI를 누르면 [`HomePage.tsx`](frontend/src/features/home/HomePage.tsx)가 남은 양을 다시 세고, [`suggest.ts`](frontend/src/features/home/suggest.ts)의 `fitsIn()`이 그 안에 드는 음료만 남깁니다.

| 아까 마신 음료 | 남은 양 | 달라지는 추천 |
| :--- | :--- | :--- |
| 투썸플레이스 아이스 아메리카노 | 카페인 14 mg, 당류 50 g | 디카페인과 제로 음료만 남음 |
| 스타벅스 아이스 카페 라떼 | 카페인 125 mg, 당류 41 g | 라떼 한 잔을 더 마실 수 있음 |
| 컴포즈커피 아이스티 | 카페인 184.4 mg, 당류 5.1 g | 달지 않은 아메리카노가 들어옴 |

- **AI를 바꾸면** 빨간 글씨와 부어 보는 음료가 바뀝니다. ChatGPT 답변은 컴포즈커피 아이스 카페라떼(247.75 mg), 네이버 AI탭 답변은 메가MGC커피 아메리카노(236 mg)입니다.
- **내가 받은 답변**은 [/pen](https://caff-pain.vercel.app/pen)에 붙여 넣습니다. 글에서 음료를 찾는 코드는 [`read.ts`](frontend/src/features/redpen/read.ts)이고, 글은 서버로 보내지 않습니다.
- **고른 다음에는** 컵 바로 아래의 `주문 화면 열기`로 직원에게 보여 줄 화면을 띄우거나, `가까운 매장 찾기`로 카카오맵을 엽니다. 처음부터 누를 수 있습니다.
- **내일 다시 열면** 새 컵이 나오고, 지난 7일에 자주 마신 음료가 맨 앞에 놓여 한 번만 누르면 됩니다. 매주 새 측정이 나오면 추천이 바뀝니다.

## 5. 화면과 디자인

손으로 그린 구상도를 휴대폰과 컴퓨터로 나눠 옮겼습니다.

![휴대폰: 처음 왔을 때, AI가 빠뜨린 카페인, 찾은 사실, 부어 보고 추가, 기록](docs/images/mobile.png)

휴대폰(390×844)을 열면 아래로 내리지 않고 이만큼 보입니다. 사람이 적은 글이 아니라 [`measure.mjs`](frontend/scripts/measure.mjs)가 크롬으로 열어 옮긴 표입니다.

<!-- first -->
| 위에서부터 | 화면에 있는 글 | 자리와 크기 | 가장 큰 글자 | 바탕 |
| :--- | :--- | :--- | :--- | :--- |
| 머리말 | 로고 | 위에서 0px, 390×65px | 없음 | `#ffffff` |
| 오늘의 컵 | 카페인과 당류가 저마다 차오르는 컵 그림 | 위에서 79px, 350×271px | 없음 | `#ffc83d` |
| 마신 양 | 카페인 186/200 mg 당류 0/50 g | 위에서 350px, 350×60px | 18px, 굵기 700 | `#ffc83d` |
| 한 줄 설명 | 오늘 마신 카페인과 당류를 세어서 다음 카페 음료를 골라 드려요 | 위에서 447px, 350×57px | 22px, 굵기 800 | `#ffc83d` |
| 아까 마신 음료 | 아이스 아메리카노 투썸플레이스 아이스 카페 라떼 스타벅스 아이스티 컴포즈커피 다른 음료 검색하기 | 위에서 535px, 350×102px | 15px, 굵기 700 | `#ffc83d` |
| 다음 한 잔 | 디카페인 콜드브루 | 위에서 684px, 350×28px | 22px, 굵기 800 | `#ffffff` |
| 바로 할 일 | 주문 화면 열기 가까운 매장 찾기 | 위에서 721px, 350×50px | 16px, 굵기 700 | `#ffffff` |
| 메뉴 | 홈 기록 AI 분석 카페별 음료 지운 메뉴 | 위에서 783px, 390×61px | 12px, 굵기 800 | `#ffffff` |
<!-- /first -->

- **순서**: 컵, 다음 한 잔, AI가 빠뜨린 카페인, 추천 음료, 찾은 사실 순서입니다. 컴퓨터에서는 왼쪽에 컵을 고정하고 오른쪽에 나머지를 놓습니다([잰 표](docs/measured.md)).
- **컵**: 갈색 물결이 카페인, 주황 물결이 당류입니다. 음료를 고르면 부었을 때의 높이가 점선으로 먼저 보이고, 휴대폰을 기울이면 수면이 수평을 지킵니다.
- **색**: 커피 `#24130e`, 꿀 `#ffc83d`, 반창고 `#ff7a45`. 그라데이션, 그림자, 이모지, 둥근 카드 없이 선과 여백으로 나눕니다.
- **글꼴**: Gothic A1 하나를 크기와 굵기로만 나눕니다.

**잰 결과**: 페이지 8개를 화면 크기 다섯 가지로 열어 쟀습니다. `npm run build` 뒤에 `npm run measure`로 다시 잴 수 있고, 명암비나 버튼 크기가 기준에 못 미치면 실패합니다.

<!-- measured -->
| 화면 | 가로 넘침 | 가장 낮은 버튼 | 가장 낮은 글자 대비 | 가장 작은 글자 | 첫 화면에서 컵의 높이 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 작은 휴대폰 320×568 | 0px | 44px | 5.31:1 | 12px | 화면의 34% |
| 휴대폰 390×844 | 0px | 44px | 5.31:1 | 12px | 화면의 32% |
| 큰 휴대폰 430×932 | 0px | 44px | 5.31:1 | 12px | 화면의 38% |
| 태블릿 768×1024 | 0px | 44px | 5.31:1 | 12px | 화면의 53% |
| 컴퓨터 1280×800 | 0px | 44px | 5.31:1 | 12px | 화면의 46% |
| **기준** | 0px | 44px 이상 | 4.5:1 이상 | 12px 이상 | |
<!-- /measured -->

배치 규칙은 [`design.css`](frontend/src/design.css)에 있고 모든 페이지의 첫 HTML에 들어갑니다. 까닭은 [디자인 문서](docs/design.md)에 적었습니다.

## 6. 데이터에서 찾은 사실

- **AI 답변에 이름이 나온 음료 10개 중 7개는 두 잔이면 성인 하루 권고량을 넘습니다.** 저가 커피를 물은 질문의 답변 6개에서 찾았습니다. ChatGPT가 권한 컴포즈커피 아이스 카페라떼는 두 잔에 495.5 mg입니다. 권고량은 [식품의약품안전처](https://mfds.go.kr/brd/m_227/view.do?seq=27563)의 성인 기준 400 mg입니다. [첫 화면의 표에서 보기](https://caff-pain.vercel.app)
- **AI는 에너지 음료의 카페인은 종종 알려 주지만, 커피의 카페인은 거의 말하지 않습니다.** 카페인을 직접 묻지 않은 답변에서 카페인 양을 알려 준 답변이 에너지 음료는 42개 중 13개, 커피는 84개 중 1개였습니다. [답변에서 보기](https://caff-pain.vercel.app/answers)
- **AI가 "강한 카페인이 필요하다면" 고려하라고 한 카페의 아이스 아메리카노는 5곳 중 4번째였습니다.** Claude가 그렇게 말한 빽다방은 166 mg, 같은 답변에 나온 메가MGC커피는 236 mg입니다. 다만 빽다방의 아이스 원조커피는 346 mg으로 57개 중 가장 많습니다. [답변에서 보기](https://caff-pain.vercel.app/answers/cafes-transactional-general)

GenRank.com 2026.12.06~2026.12.27 주 측정, 하루 목표를 당류 50 g, 카페인 200 mg으로 정한 예시입니다. 음료 57개의 수치는 카페 공식 자료에서 옮겨 [`drinks.json`](backend/app/catalog/drinks.json)에 원본 주소와 확인한 날짜를 적었습니다. 센 방법과 한계, 다른 사실은 [기능 문서](docs/features.md)에 있습니다.

## 7. 더 보기

[기능과 찾은 사실](docs/features.md) / [디자인](docs/design.md) / [아키텍처, ERD, 기술 스택](docs/architecture.md) / [백엔드](backend/README.md) / [프론트엔드](frontend/README.md)

`npm run build`를 하면 [`check.mjs`](frontend/scripts/check.mjs)가 이 문서와 모든 페이지에 빠진 것이 없는지 확인하고, 빠졌으면 배포를 멈춥니다.

음료를 고를 때 참고하는 서비스이며 진단이나 치료를 대신하지 않습니다. 알레르기가 있으면 주문할 때 매장에 다시 확인해야 합니다. 라이선스는 [MIT](LICENSE), 문의는 caffpain.team@gmail.com입니다.
