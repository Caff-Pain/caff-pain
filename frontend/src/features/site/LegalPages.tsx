import { Page } from "../../components/layout/Page";
import { Notice } from "../../components/ui/Notice";

interface Section {
  title: string;
  lines: string[];
}

// 실제로 공개하기 전에 전문가 검토를 받고 빈칸을 채워야 한다
const TERMS: Section[] = [
  { title: "서비스의 내용", lines: ["아까 마신 음료와 회원이 정한 목표, 피할 성분을 바탕으로 카페 음료를 추천합니다.", "추천은 참고 자료이며 진단, 치료, 의료진의 조언을 대신하지 않습니다."] },
  { title: "가입", lines: ["만 14세 이상이면 카카오 계정으로 가입할 수 있습니다.", "건강 정보 수집에 동의하지 않아도 가입할 수 있습니다."] },
  { title: "음료 정보", lines: ["당류, 카페인, 알레르기 정보는 브랜드가 공개한 자료를 옮긴 것이며, 실제 음료와 다를 수 있습니다.", "알레르기가 있으면 주문할 때 매장에 다시 확인해야 합니다."] },
  { title: "탈퇴", lines: ["설정의 계정에서 언제든 탈퇴할 수 있습니다."] },
  { title: "운영자 정보", lines: ["공개 전에 채울 항목: 운영자 이름, 연락처, 시행일"] },
];

const PRIVACY: Section[] = [
  { title: "수집하는 정보", lines: ["필수: 카카오 회원번호, 닉네임, 태어난 해", "선택: 알레르기, 당뇨병, 카페인을 줄여야 하는 질환, 임신과 수유 여부, 체중, 하루 목표, 음료 취향"] },
  { title: "쓰는 목적", lines: ["회원을 구분하고, 음료를 추천하는 데만 씁니다.", "건강 정보를 광고에 쓰거나 GenRank.com, 카카오에 보내지 않습니다."] },
  { title: "보관과 삭제", lines: ["건강 정보는 암호화해 보관합니다.", "건강 정보 동의를 철회하면 해당 정보를 바로 지우고, 탈퇴하면 모든 정보를 지웁니다."] },
  { title: "회원의 권리", lines: ["설정에서 정보를 확인하고 고칠 수 있으며, 동의 철회와 탈퇴도 할 수 있습니다."] },
  { title: "책임자", lines: ["공개 전에 채울 항목: 개인정보 보호책임자, 연락처, 시행일"] },
];

function Legal({ title, sections }: { title: string; sections: Section[] }) {
  return (
    <Page title={title}>
      <Notice kind="warn">초안이에요. 정식으로 공개하기 전에 검토를 거쳐 바뀔 수 있어요.</Notice>
      <div className="mt-10 max-w-3xl space-y-10">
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
