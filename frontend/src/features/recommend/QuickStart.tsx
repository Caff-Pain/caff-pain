import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button, ButtonLink } from "../../components/ui/Button";
import { DAY_GOAL, isKnown } from "../after/after";
import { found, totalAnswers } from "../answers/words";
import { useCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog, Drink } from "../catalog/types";
import { CupStatus, say, used } from "../cup/CupStatus";
import { DrinkTile } from "../cup/DrinkTile";
import { fill, nextPours } from "../cup/fill";
import { Glass } from "../cup/Glass";
import { NextPours } from "../cup/NextPours";
import { Steps } from "../cup/Steps";
import { useSteps } from "../cup/useSteps";
import { recentDrinks } from "./dayLog";
import { useStart } from "./useStart";

// 처음 고를 수 있게 놓아 두는 음료. 카페마다 하나씩
export const START_DRINKS = ["twosome-04", "starbucks-11", "mega-07", "compose-06"];

// 첫 화면. 마신 음료를 누르면 컵이 차고, 다음 잔을 부으면 넘치는지 바로 보인다
export function QuickStart() {
  const { catalog } = useCatalog();
  const start = useStart();
  const title = (
    <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
      아까 마신 거까지 세어서
      <br />
      다음 한 잔을 골라 드려요
    </h1>
  );
  if (catalog?.drinks.length) return <Pouring catalog={catalog} title={title} onStart={start} />;
  return (
    <>
      {title}
      <Button className="mt-6" onClick={() => start()}>
        추천 보기
      </Button>
    </>
  );
}

function Pouring({ catalog, title, onStart }: { catalog: Catalog; title: React.ReactNode; onStart: (id?: string) => void }) {
  const { brands, drinks, answers } = catalog;
  // 미리 만든 HTML과 같게 그린 다음에 최근에 마신 음료를 앞에 둔다
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => setRecent(recentDrinks(START_DRINKS.length)), []);
  const choices = [...new Set([...recent, ...START_DRINKS])]
    .flatMap((id) => drinks.find((d) => d.id === id && isKnown(d)) ?? [])
    .slice(0, START_DRINKS.length);
  const [had, setHad] = useState<Drink | null>(null);
  const [next, setNext] = useState<Drink | null>(null);

  const { step, go, advance, showCup, nextRef, cupRef } = useSteps();

  const before = fill(had ? [had] : [], DAY_GOAL);
  const after = next && had ? fill([had, next], DAY_GOAL) : before;
  const [big, small] = had ? say(after) : ["아까 뭐", "마셨어요?"];
  return (
    <div className="grid flex-1 grid-cols-[1fr_auto] grid-rows-[auto_minmax(8.5rem,1fr)_auto] gap-x-3 gap-y-3 md:grid-cols-[1fr_22rem] md:grid-rows-[auto_auto_auto] md:gap-x-16 md:gap-y-8">
      <div className="col-span-2 md:col-span-1">{title}</div>
      <div ref={cupRef} className="scroll-mt-20 self-center">
        <p className="text-[clamp(1.15rem,6vw,1.9rem)] leading-[1.2] font-extrabold tracking-tight whitespace-nowrap tabular-nums md:text-4xl">
          <span className="block">{big}</span>
          <span className="block">{small}</span>
        </p>
        <p className="mt-2 text-sm">{had ? used(after) : "누르면 컵에 부어요"}</p>
      </div>
      <div className="relative w-[42vw] max-w-44 md:max-w-none md:col-start-2 md:row-span-3 md:row-start-1 md:w-full md:self-center">
        <Glass had={had} next={next} before={before} after={after} className="absolute inset-0 size-full md:static" />
      </div>
      <div className="col-span-2 md:col-span-1">
        <CupStatus fill={after} />
        <Steps step={step} had={had?.name ?? null} next={next?.name ?? null} onStep={go} nextRef={nextRef} />
        <div key={step} className={had ? "animate-rise" : ""}>
          {had && step === "next" ? (
            <NextPours
              catalog={catalog}
              pours={nextPours(catalog, [had], DAY_GOAL)}
              next={next}
              onPour={(d) => {
                setNext(d);
                showCup();
              }}
            />
          ) : (
            <ul className="grid grid-cols-2 gap-2">
              {choices.map((d) => (
                <li key={d.id}>
                  <DrinkTile
                    className="h-full"
                    drink={d}
                    note={`${brands.find((b) => b.id === d.brandId)?.name}${recent.includes(d.id) ? ", 최근" : ""}`}
                    on={d.id === had?.id}
                    onClick={() => {
                      setHad(d);
                      setNext(null);
                      advance();
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <ButtonLink to={had ? `/cup?d=${had.id}` : "/cup"} variant="outline" className="px-1!">
            화면을 컵으로 쓰기
          </ButtonLink>
          {had ? (
            <Button className="px-1!" onClick={() => onStart(had.id)}>
              맞는 다음 잔 찾기
            </Button>
          ) : (
            <Button variant="outline" className="px-1!" onClick={() => onStart()}>
              다른 음료 찾기
            </Button>
          )}
        </div>
        <div className="mt-3 [&_*]:text-espresso [&_p]:text-[.8125rem]">
          {!!answers?.ais.length && (
            <p className="md:hidden">
              <Link to="/answers" className="font-bold underline underline-offset-4">
                AI 답변 {totalAnswers(answers)}개 중 카페인 양을 말한 답변은 {found(answers, "caffeineAmount")}개
              </Link>
            </p>
          )}
          <GenRankSource catalog={catalog} />
        </div>
      </div>
    </div>
  );
}
