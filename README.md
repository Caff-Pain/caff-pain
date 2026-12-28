<p align="center">
  <img src="docs/images/banner.png" alt="아까 마신 거까지" width="100%" />
</p>

아까 마신 음료까지 세어서 다음 한 잔을 골라 드려요. AI가 추천한 카페의 음료를 오늘 남은 당류와 카페인, 피할 성분으로 걸러 주는 웹 서비스입니다.

**[서비스 바로 가기](https://caff-pain.vercel.app)** / GenRank.com 개발·영상 공모전 2027 개발 트랙 / 팀 Caff-Pain / AI 추천 데이터 출처 [GenRank.com](https://www.genrank.com/ko-kr)

**누가 쓰나요?** 카페 음료를 하루 두 잔 이상 마시는 사람이, 두 번째 잔을 주문하려고 줄을 서 있을 때 엽니다.

![첫 화면에서 다음 잔을 부으면 컵이 넘치고, 휴대폰을 기울이면 음료가 출렁입니다](docs/images/cup.png)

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
| `GET https://www.genrank.com/api/v2/categories/places-cafes/matrix?language=ko&limit=50` | 카페마다 언급한 AI 수, 다음 잔과 추천의 순서, 측정 주 |
| `GET https://www.genrank.com/api/v2/categories/places-cafes/questions?language=ko` | 커피를 물은 질문 고르기 |
| `GET https://www.genrank.com/api/v2/questions/results?slugs=...&language=ko` | AI 6곳의 답변 원문에서 낱말 세기 |

언급 수는 한 시간, 답변은 하루 동안 저장해 쓰고 다시 받습니다. 매일 오전 6시 17분에는 화면도 다시 만들어 새 측정 주를 반영합니다. 키는 백엔드 환경 변수에만 있습니다. 숫자 옆의 링크를 누르면 GenRank.com의 해당 페이지가 열립니다.

## 3. 느린 응답, 빈 결과, API 오류

[/states](https://caff-pain.vercel.app/states)에서 실제 안내를 볼 수 있습니다. 코드는 [`DataStates.tsx`](frontend/src/features/catalog/DataStates.tsx)에 모았습니다.

| 상황 | 화면에 나오는 글 | 할 수 있는 일 |
| :--- | :--- | :--- |
| 응답이 4초 넘게 걸림 | 조금 오래 걸리고 있어요 | 저장해 둔 자료 먼저 보기 |
| GenRank.com이나 서버의 API 오류 | 새 자료를 받지 못했어요. 저장해 둔 (측정 주) 자료를 보여 드려요 | `다시 시도` |
| 저장해 둔 자료도 없음 | 서버에 연결하지 못했어요 | `다시 시도` |
| GenRank.com 결과가 비었음 | 지금은 보여 드릴 카페와 음료가 없어요 | `다시 확인` |
| 맞는 음료가 없음 | 피할 성분을 빼고 나니 남은 음료가 없어요 | 카페별 음료, 설정으로 가기 |

![새 자료를 받지 못했을 때, 결과가 비었을 때, 찾는 음료가 없을 때의 화면](docs/images/states.png)

## 4. 디자인과 휴대폰

![휴대폰에서 음료를 누르고, 맞는 음료를 보고, 주문할 때 보여 주고, 지난 7일을 돌아보는 화면](docs/images/mobile.png)

카페에서 보는 컵, 메뉴판, 영수증, 주문서로 화면을 만들었습니다. 카드와 그라데이션을 쓰지 않고 선과 여백으로 나눕니다.

- **순서**: 한 줄 설명, `아까 뭐 마셨어요?`, 컵, 음료 네 가지 순서입니다. 컵이 남는 높이를 모두 쓰고, 누를 음료는 엄지가 닿는 아래에 둡니다.
- **크기**: 390px 휴대폰의 첫 화면은 스크롤이 없습니다. 제목 28px, 음료 이름 15px, 음료 칸 높이 64px, 버튼 44px 이상입니다. 320px에서도 가로로 넘치지 않습니다.
- **색**: 커피 `#24130e`, 꿀 `#ffc83d`, 반창고 `#ff7a45`, 버터 `#fff1c9`. 주요 글자의 명암비는 6.4:1 이상입니다.
- **움직임**: 휴대폰을 기울이면 수면이 수평을 지킵니다. 움직임을 줄인 기기에서는 멈춥니다.

배치 규칙은 [`design.css`](frontend/src/design.css)에 있고 모든 페이지의 첫 HTML에 들어갑니다. 까닭은 [디자인 문서](docs/design.md)에 적었습니다.

## 5. 데이터에서 찾은 사실

- **카페라떼 한 잔 뒤에 더 마실 수 있는 음료가 57개 중 4개에서 20개까지 갈립니다.** AI 6곳이 모두 언급한 컴포즈커피와 메가MGC커피가 4개로 가장 적고, 5곳이 언급한 스타벅스가 20개로 가장 많습니다. [메뉴판에서 보기](https://caff-pain.vercel.app/after)
- **커피를 물은 AI 답변 24개에 카페인 양, 당류, 알레르기 이야기는 한 번도 없었습니다.** [답변에서 보기](https://caff-pain.vercel.app/answers)

GenRank.com 2026.12.06~2026.12.27 주 측정, 하루 목표를 당류 50 g, 카페인 200 mg으로 정한 예시입니다. 음료 57개의 수치는 카페 공식 자료에서 옮겨 [`drinks.json`](backend/app/catalog/drinks.json)에 원본 주소와 확인한 날짜를 적었습니다. 센 방법과 한계는 [기능 문서](docs/features.md)에 있습니다.

## 6. 더 보기

[기능과 찾은 사실](docs/features.md) / [디자인](docs/design.md) / [아키텍처, ERD, 기술 스택](docs/architecture.md) / [백엔드](backend/README.md) / [프론트엔드](frontend/README.md)

`npm run build`를 하면 [`check.mjs`](frontend/scripts/check.mjs)가 이 문서와 모든 페이지에 빠진 것이 없는지 확인하고, 빠졌으면 배포를 멈춥니다.

음료를 고를 때 참고하는 서비스이며 진단이나 치료를 대신하지 않습니다. 알레르기가 있으면 주문할 때 매장에 다시 확인해야 합니다. 라이선스는 [MIT](LICENSE), 문의는 caffpain.team@gmail.com입니다.
