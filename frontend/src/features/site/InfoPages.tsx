import { Page } from "../../components/layout/Page";
import { ButtonLink } from "../../components/ui/Button";
import { SITE } from "../../lib/site";
import { CRITERIA, FAQ } from "./content";
import { Faq } from "./Faq";

export function AboutPage() {
  return (
    <Page title="서비스 소개" lead="아까 마신 음료를 빼고 남은 양으로 다음 카페 음료를 고르는 서비스예요.">
      <div className="max-w-2xl space-y-10">
          <section>
            <h2 className="text-xl font-bold">왜 만들었나요?</h2>
            <p className="mt-3">
              오후에 두 번째 커피를 고를 때 필요한 건 인기 순위만이 아니에요. 오늘 당류와 카페인을 얼마나 먹었는지, 피해야 할 성분이
              있는지에 따라 맞는 음료가 달라져요. {SITE.service}은 그 조건을 AI 추천에 더해요.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-bold">누가 쓰면 좋나요?</h2>
            <ul className="mt-3 list-disc space-y-1 pl-6">
              <li>하루에 카페 음료를 두 잔 이상 마시는 사람</li>
              <li>당뇨병이나 전단계로 당류를 살피는 사람</li>
              <li>우유, 대두, 견과류 같은 성분을 피하는 사람</li>
              <li>카페인을 줄이라는 안내를 받은 사람</li>
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-bold">하지 않는 일</h2>
            <p className="mt-3">진단, 혈당 예측, 약 조절은 하지 않아요. 치료 중이라면 의료진의 안내를 먼저 따라 주세요.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold">만든 사람들</h2>
            <p className="mt-3">
              {SITE.team} 팀이 만들고 있어요. 코드는{" "}
              <a href={SITE.github} className="font-bold underline underline-offset-4">
                GitHub
              </a>
              에서 볼 수 있어요.
            </p>
          </section>
          <ButtonLink to="/criteria">추천 기준 보기</ButtonLink>
      </div>
    </Page>
  );
}

export function CriteriaPage() {
  return (
    <Page title="추천 기준" lead="조건에 맞는 음료만 남긴 다음, 내 기록과 AI 추천으로 순서를 정해요.">
      <dl className="divide-y divide-line border-y border-line">
        {CRITERIA.map((c) => (
          <div key={c.name} className="grid gap-2 py-6 md:grid-cols-[12rem_1fr]">
            <dt className="text-xl font-bold">{c.name}</dt>
            <dd className="max-w-2xl">{c.detail}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-14 text-xl font-bold">알레르기 표시는 네 가지로 나눠요</h2>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-lg text-left">
          <thead>
            <tr className="border-b-2 border-espresso">
              <th className="py-3 pr-4">표시</th>
              <th className="py-3 pr-4">뜻</th>
              <th className="py-3">추천</th>
            </tr>
          </thead>
          <tbody className="[&_td]:py-3 [&_td]:pr-4 [&_tr]:border-b [&_tr]:border-line">
            <tr>
              <td className="font-bold">포함</td>
              <td>브랜드 표시에 그 성분이 있어요</td>
              <td>빼요</td>
            </tr>
            <tr>
              <td className="font-bold">섞일 수 있음</td>
              <td>같은 시설이나 기구에서 그 성분을 써요</td>
              <td>빼요</td>
            </tr>
            <tr>
              <td className="font-bold">표시에 없음</td>
              <td>브랜드 표시에 그 성분이 없어요</td>
              <td>보여 줘요</td>
            </tr>
            <tr>
              <td className="font-bold">정보 없음</td>
              <td>브랜드가 공개한 정보를 찾지 못했어요</td>
              <td>빼요</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Page>
  );
}

export function FaqPage() {
  return (
    <Page title="Q&A" lead="자주 묻는 질문을 모았어요.">
      <div className="space-y-12">
        {FAQ.map((g) => (
          <section key={g.group} className="grid gap-4 md:grid-cols-[12rem_1fr]">
            <h2 className="text-xl font-bold">{g.group}</h2>
            <Faq items={g.items} />
          </section>
        ))}
      </div>
      <div className="mt-14 flex flex-wrap items-center gap-4">
        <p className="text-lg font-bold">찾는 답이 없나요?</p>
        <ButtonLink to="/contact">문의하기</ButtonLink>
      </div>
    </Page>
  );
}

export function NotFoundPage() {
  return (
    <Page title="페이지를 찾을 수 없어요" lead="주소가 바뀌었거나 없는 페이지예요.">
      <ButtonLink to="/">홈으로 가기</ButtonLink>
    </Page>
  );
}
