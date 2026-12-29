export const SITE = {
  service: "Caff-Pain",
  team: "Caff-Pain",
  github: "https://github.com/Caff-Pain/caff-pain",
  genrank: "https://www.genrank.com/ko-kr",
  genrankCafes: "https://www.genrank.com/ko-kr/c/places-cafes",
  contactEmail: "caffpain.team@gmail.com",
  // 개인정보 보호책임자
  privacyOfficer: "이건희",
  // 이용약관과 개인정보 처리방침의 시행일
  effectiveDate: "2026년 12월 29일",
};

// 다섯 메뉴. 휴대폰에서는 아래쪽, 컴퓨터에서는 위쪽에 놓는다
export const NAV = [
  { to: "/", label: "홈" },
  { to: "/log", label: "기록" },
  { to: "/answers", label: "AI 분석" },
  { to: "/brands", label: "카페별 음료" },
  { to: "/after", label: "지운 메뉴" },
];

// 사람 그림을 누르면 나오는 나머지 메뉴
export const MORE = [
  { to: "/faq", label: "Q&A" },
  { to: "/about", label: "서비스 소개" },
  { to: "/criteria", label: "추천 기준" },
  { to: "/contact", label: "문의" },
  { to: "/terms", label: "이용약관" },
  { to: "/privacy", label: "개인정보 처리방침" },
];
