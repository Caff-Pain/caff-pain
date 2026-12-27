import { ButtonLink } from "../../components/ui/Button";
import type { Catalog } from "../catalog/types";
import { AnswerDots, AnswerNote } from "./AnswerDots";
import { headline } from "./words";

// 홈에서 이 서비스가 왜 필요한지 보여 준다
export function AnswerTeaser({ catalog }: { catalog: Catalog }) {
  const check = catalog.answers;
  if (!check?.ais.length) return null;
  return (
    <section className="border-b border-espresso py-14 md:py-20">
      <h2 className="max-w-3xl text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{headline(check)}</h2>
      <p className="mt-3 mb-8 max-w-2xl text-lg">
        카페를 추천해 달라고 하면 AI는 어디가 맛있는지 말해 줘요. 한 잔에 카페인이 얼마나 들었는지, 내가 아까 뭘 마셨는지는 말하지
        않아요. 그 빈칸을 여기서 채워요.
      </p>
      <AnswerDots check={check} />
      <div className="mt-5">
        <AnswerNote check={check} />
      </div>
      <ButtonLink to="/answers" variant="outline" className="mt-5">
        내가 쓰는 AI는 어떤지 보기
      </ButtonLink>
    </section>
  );
}
