import { countLeft, DAY_GOAL, isKnown } from "../features/after/after";
import { headline } from "../features/answers/words";
import { PICKS } from "../features/catalog/picks";
import type { Catalog } from "../features/catalog/types";
import { SITE } from "./site";

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  // public 폴더의 공유 그림
  image: string;
}

const og = (name: string) => `/og/${name}.png`;
const withSite = (title: string) => `${title} | ${SITE.service}`;

// 검색엔진이 읽을 페이지. 빌드할 때 페이지마다 HTML을 만든다
export function publicPages({ brands, drinks, answers }: Catalog): PageMeta[] {
  const names = brands.map((b) => b.name).join(", ");
  return [
    {
      path: "/",
      title: `${SITE.service} | 다음 카페 음료 고르기`,
      description:
        "카페에서 두 번째 잔을 고를 때, 아까 마신 음료의 당류와 카페인을 빼고 AI가 추천한 카페에서 나에게 맞는 음료를 골라요.",
      image: og("home"),
    },
    {
      path: "/brands",
      title: withSite("카페별 음료의 당류와 카페인"),
      description: `${names}의 음료 ${drinks.length}개를 당류, 카페인, 알레르기 정보로 비교해요.`,
      image: og("brands"),
    },
    ...brands.map((b) => ({
      path: `/brands/${b.id}`,
      title: withSite(`${b.name} 음료의 당류와 카페인`),
      description: `${b.name} 음료 ${drinks.filter((d) => d.brandId === b.id).length}개의 당류, 카페인, 알레르기 정보예요. AI가 이 카페를 얼마나 언급했는지도 함께 보여 줘요.`,
      image: og(b.id),
    })),
    ...PICKS.map((p) => ({
      path: `/picks/${p.id}`,
      title: withSite(`${p.title} ${drinks.filter(p.match).length}개`),
      description: `${names}에서 찾은 ${p.title}예요. ${p.lead}`,
      image: og(p.id),
    })),
    {
      path: "/answers",
      title: withSite(answers?.ais.length ? headline(answers) : "AI가 안 한 말"),
      description: "AI 6곳에 카페를 물었을 때 실제로 돌아온 답변에서, 카페인과 당류, 알레르기를 말한 답변이 몇 개인지 세었어요.",
      image: og("answers"),
    },
    {
      path: "/cup",
      title: withSite("휴대폰 화면이 오늘의 컵"),
      description: "아까 마신 음료를 부으면 휴대폰 화면이 컵처럼 카페인과 당류로 차올라요. 다음 잔을 부어 하루 목표를 넘는지 보고, 휴대폰을 기울여 보세요.",
      image: og("cup"),
    },
    {
      path: "/after",
      title: withSite("한 잔이 지운 메뉴"),
      description: `아까 마신 음료를 누르면, 하루 목표를 넘게 되는 음료를 ${names} 메뉴판에서 지워요.`,
      image: og("after"),
    },
    ...drinks.filter(isKnown).map((d) => {
      const name = `${brands.find((b) => b.id === d.brandId)?.name} ${d.name}`;
      const left = countLeft(d, drinks, DAY_GOAL);
      return {
        path: `/after/${d.id}`,
        title: withSite(`${name} 한 잔을 마시면 남는 음료 ${left}개`),
        description: `${name} 한 잔을 마신 뒤 하루 목표(당류 ${DAY_GOAL.sugarG} g, 카페인 ${DAY_GOAL.caffeineMg} mg) 안에서 더 마실 수 있는 음료는 ${drinks.length}개 중 ${left}개예요.`,
        image: og("after"),
      };
    }),
    {
      path: "/about",
      title: withSite("서비스 소개"),
      description: "하루에 카페 음료를 두 잔 이상 마시거나, 당류와 카페인, 알레르기 성분을 살피는 사람을 위해 만들었어요.",
      image: og("about"),
    },
    {
      path: "/criteria",
      title: withSite("추천 기준"),
      description: "당류, 카페인, 알레르기, 온도, 크기, AI 추천의 여섯 조건을 어떻게 확인하고 순서를 정하는지 설명해요.",
      image: og("criteria"),
    },
    {
      path: "/faq",
      title: withSite("Q&A"),
      description: "추천 순서, 음료 수치의 출처, 알레르기 표시, 건강 정보와 탈퇴에 관한 답을 모았어요.",
      image: og("faq"),
    },
    {
      path: "/states",
      title: withSite("자료가 없거나 늦을 때"),
      description: "새 자료를 받지 못했거나, 응답이 늦거나, 결과가 비었을 때 화면에 나오는 안내와 다음에 할 일을 미리 볼 수 있어요.",
      image: og("faq"),
    },
    {
      path: "/contact",
      title: withSite("문의"),
      description: "틀린 음료 정보나 추가하고 싶은 카페를 알려 주세요.",
      image: og("home"),
    },
    {
      path: "/terms",
      title: withSite("이용약관"),
      description: `${SITE.service}의 서비스 내용, 가입, 음료 정보, 탈퇴에 관한 약관이에요.`,
      image: og("home"),
    },
    {
      path: "/privacy",
      title: withSite("개인정보 처리방침"),
      description: "어떤 정보를 왜 수집하고, 어떻게 보관하고 지우는지 설명해요.",
      image: og("home"),
    },
  ];
}

// 사람마다 내용이 달라 빈 HTML만 만드는 페이지
export const APP_PAGES = [
  { path: "/login", title: withSite("로그인") },
  { path: "/login/callback", title: withSite("로그인") },
  { path: "/signup", title: withSite("회원가입") },
  { path: "/app", title: withSite("내 추천") },
  { path: "/app/next", title: withSite("내 추천") },
  { path: "/app/week", title: withSite("내 추천") },
  { path: "/app/settings", title: withSite("설정") },
];
