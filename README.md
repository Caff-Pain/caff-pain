# 아까 마신 거까지

카페에서 두 번째 잔을 고를 때, 아까 마신 음료까지 세어서 다음 한 잔을 골라 주는 서비스입니다.

AI에게 카페를 물으면 브랜드는 알려 주지만, 내가 오늘 당류와 카페인을 얼마나 먹었는지는 모릅니다. 이 서비스는 GenRank.com이 공개한 AI 추천에 카페 공식 메뉴의 당류, 카페인, 알레르기 정보와 내 조건을 더합니다. 그래서 AI가 많이 추천한 카페와 지금 나에게 맞는 음료가 있는 카페가 얼마나 다른지 보여 줍니다.

팀 Caff-Pain, GenRank.com 개발·영상 공모전 2027 개발 트랙

## 쓰는 방법

1. 첫 화면에서 아까 마신 음료를 누릅니다. 로그인하지 않아도 됩니다.
2. 하루 목표에서 남은 당류와 카페인을 봅니다.
3. "아까 마신 거까지 반영하기"를 누르면 여섯 조건에 맞는 순서로 바뀝니다.
4. 마신 음료로 기록하거나, 가까운 매장과 공식 메뉴를 확인합니다.

여섯 조건은 당류, 카페인, 알레르기, 온도, 크기, AI 추천입니다. 확인할 수 없는 조건은 맞는 것으로 세지 않습니다.

## 쓴 GenRank.com API

기본 주소는 `https://www.genrank.com/api/v2`이고, 백엔드에서만 부릅니다.

| 경로 | 쓰는 곳 | 코드 |
| --- | --- | --- |
| `GET /categories/places-cafes/matrix?language=ko&limit=50` | 카페마다 언급한 AI 수, 측정 주, 추천 순서 | `backend/app/brands` |

응답은 한 시간 동안 저장해 두고 쓰며, 그 뒤에는 다시 읽어 새 측정 주를 반영합니다. GenRank에 연결되지 않으면 마지막으로 받은 결과를 씁니다.

## 음료 자료

컴포즈커피, 메가MGC커피, 빽다방, 스타벅스의 공식 메뉴 페이지에서 옮겼습니다. 음료마다 확인한 날짜와 원본 주소를 `backend/app/catalog/drinks.json`에 적었습니다. 카페가 공개하지 않은 값은 0이 아니라 `null`로 두고, 확인한 지 14일이 지난 수치는 맞는 조건으로 세지 않습니다.

이 서비스는 음료를 고를 때 참고하는 용도이며, 진단이나 치료를 대신하지 않습니다.

## 폴더와 실행

| 폴더 | 내용 | 실행 방법 |
| --- | --- | --- |
| `backend` | FastAPI, PostgreSQL | [backend/README.md](backend/README.md) |
| `frontend` | React, TypeScript, Tailwind CSS | [frontend/README.md](frontend/README.md) |

백엔드를 먼저 켠 뒤 프론트엔드를 켭니다.

## 개발 기록

처음에는 저장소 두 개로 개발하고 커밋 기록을 살려 합쳤습니다. ISSUE와 PR은 이전 저장소에서 볼 수 있습니다.

- [FE-React](https://github.com/Caff-Pain/FE-React)
- [BE-FastAPI](https://github.com/Caff-Pain/BE-FastAPI)
