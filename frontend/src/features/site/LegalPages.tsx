import { Page } from "../../components/layout/Page";
import { SITE } from "../../lib/site";

interface Section {
  title: string;
  lines: string[];
}

const TERMS: Section[] = [
  {
    title: "서비스의 내용",
    lines: [
      "아까 마신 음료와 회원이 정한 목표, 피할 성분을 바탕으로 카페 음료를 추천합니다.",
      "추천은 참고 자료이며 진단, 치료, 의료진의 조언을 대신하지 않습니다.",
    ],
  },
  {
    title: "가입",
    lines: [
      "만 14세 이상이면 카카오 계정으로 가입할 수 있습니다. 태어난 해만 받기 때문에 만 14세가 되는 해에는 가입할 수 없습니다.",
      "건강 정보 수집에 동의하지 않아도 가입할 수 있습니다.",
      "이용 요금은 없습니다.",
    ],
  },
  {
    title: "음료 정보",
    lines: [
      "당류, 카페인, 알레르기 정보는 카페가 공개한 자료를 옮긴 것이며, 실제 음료와 다를 수 있습니다.",
      "알레르기가 있으면 주문할 때 매장에 다시 확인해야 합니다.",
      "AI 추천 자료의 출처는 GenRank.com입니다.",
    ],
  },
  {
    title: "서비스 변경과 종료",
    lines: ["서비스 내용을 크게 바꾸거나 서비스를 끝낼 때는 미리 화면에 알립니다."],
  },
  { title: "탈퇴", lines: ["설정의 계정에서 언제든 탈퇴할 수 있습니다."] },
  {
    title: "운영자와 시행일",
    lines: [`운영자: ${SITE.team}`, `연락처: ${SITE.contactEmail}`, `시행일: ${SITE.effectiveDate}`],
  },
];

const PRIVACY: Section[] = [
  {
    title: "수집하는 정보",
    lines: [
      "가입할 때 꼭 받는 정보: 카카오 회원번호, 닉네임, 태어난 해",
      "넣고 싶을 때만 받는 정보: 체중, 하루 당류와 카페인 목표, 음료 온도와 크기 취향",
      "따로 동의할 때만 받는 건강 정보: 알레르기, 당뇨병, 카페인을 줄여야 하는 질환, 임신과 수유 여부",
      "문의할 때 받는 정보: 메일 주소와 문의 내용",
      "접속할 때 IP 주소 같은 접속 기록이 아래에 적은 회사의 서버에 남을 수 있습니다.",
    ],
  },
  {
    title: "쓰는 목적",
    lines: [
      "회원을 구분하고, 음료를 추천하고, 문의에 답하는 데만 씁니다.",
      "건강 정보를 광고에 쓰거나 GenRank.com, 카카오에 보내지 않습니다.",
    ],
  },
  {
    title: "보관과 삭제",
    lines: [
      "회원 정보는 탈퇴할 때까지 보관하고, 탈퇴하면 바로 지웁니다.",
      "건강 정보는 암호화해 보관하고, 동의를 철회하면 바로 지웁니다.",
      "데이터베이스를 되살리기 위한 기록에는 지운 정보가 짧은 기간 남을 수 있습니다.",
      "문의 메일은 처리가 끝나면 지웁니다.",
    ],
  },
  {
    title: "이용하는 브라우저에 저장하는 정보",
    lines: [
      "마신 음료와 날짜, 시각은 서버로 보내지 않고 브라우저에만 저장하며, 7일이 지난 기록은 다음 음료를 기록할 때 지웁니다. 로그아웃하거나 탈퇴하면 바로 지웁니다.",
      "붙여 넣은 AI 답변은 화면에서만 읽고, 서버로 보내거나 브라우저에 저장하지 않습니다.",
      "새 측정에서 달라진 카페를 알려 주려고, 마지막으로 본 AI 언급 수도 브라우저에 저장합니다.",
      "로그인을 유지하기 위한 정보도 브라우저에 저장합니다. 광고나 방문 분석을 위한 쿠키는 쓰지 않습니다.",
    ],
  },
  {
    title: "정보를 맡기는 회사와 해외 보관",
    lines: [
      "Neon(미국 회사): 회원 정보를 저장하는 데이터베이스",
      "Railway(미국 회사): 회원 정보를 처리하는 서버",
      "Vercel(미국 회사): 화면을 보여 주는 서버. 회원 정보는 저장하지 않습니다.",
      "Google(미국 회사): 문의 메일과 화면 글꼴",
      "회원 정보는 가입하거나 정보를 저장할 때 암호화된 통신으로 한국 밖에 있는 서버에 전송되어, 탈퇴할 때까지 보관됩니다.",
      "해외 보관을 원하지 않으면 가입하지 않고 체험으로 이용할 수 있고, 이미 가입했다면 탈퇴할 수 있습니다.",
    ],
  },
  {
    title: "회원의 권리",
    lines: [
      "설정에서 정보를 확인하고 고칠 수 있으며, 동의 철회와 탈퇴도 할 수 있습니다.",
      "직접 하기 어려우면 아래 연락처로 요청할 수 있습니다.",
    ],
  },
  {
    title: "개인정보 보호책임자와 시행일",
    lines: [
      `개인정보 보호책임자: ${SITE.team} ${SITE.privacyOfficer}`,
      `연락처: ${SITE.contactEmail}`,
      `시행일: ${SITE.effectiveDate}`,
    ],
  },
];

function Legal({ title, sections }: { title: string; sections: Section[] }) {
  return (
    <Page title={title} lead={`${SITE.effectiveDate}부터 적용해요.`}>
      <div className="max-w-3xl space-y-10">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-xl font-bold">{s.title}</h2>
            <ul className="mt-3 list-disc space-y-1 pl-6">
              {s.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Page>
  );
}

export const TermsPage = () => <Legal title="이용약관" sections={TERMS} />;
export const PrivacyPage = () => <Legal title="개인정보 처리방침" sections={PRIVACY} />;
