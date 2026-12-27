import { useEffect, useState } from "react";
import { Button, ButtonLink } from "../../components/ui/Button";
import { SITE } from "../../lib/site";
import { DAY_GOAL, isKnown } from "../after/after";
import { useCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog, Drink } from "../catalog/types";
import { CupStatus } from "../cup/CupStatus";
import { fill, nextPours } from "../cup/fill";
import { Glass } from "../cup/Glass";
import { NextPours } from "../cup/NextPours";
import { recentDrinks } from "./dayLog";
import { useStart } from "./useStart";

// 처음 고를 수 있게 놓아 두는 음료. 카페마다 하나씩
export const START_DRINKS = ["twosome-04", "starbucks-11", "mega-07", "compose-06"];

// 첫 화면. 마신 음료를 누르면 컵이 차고, 다음 잔을 부으면 넘치는지 바로 보인다
export function QuickStart() {
  const { catalog } = useCatalog();
  const start = useStart();
  return (
    <>
      <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-6xl">{SITE.service}</h1>
      <p className="mt-2 text-lg leading-snug font-bold text-balance sm:mt-4 sm:text-2xl">아까 마신 음료까지 세어서 다음 한 잔을 골라 드려요</p>
      {catalog?.drinks.length ? (
        <Pouring catalog={catalog} onStart={start} />
      ) : (
        <Button className="mt-6" onClick={() => start()}>
          추천 보기
        </Button>
      )}
    </>
  );
}

function Pouring({ catalog, onStart }: { catalog: Catalog; onStart: (id?: string) => void }) {
  const { brands, drinks } = catalog;
  // 미리 만든 HTML과 같게 그린 다음에 최근에 마신 음료를 앞에 둔다
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => setRecent(recentDrinks(START_DRINKS.length)), []);
  const choices = [...new Set([...recent, ...START_DRINKS])]
    .flatMap((id) => drinks.find((d) => d.id === id && isKnown(d)) ?? [])
    .slice(0, START_DRINKS.length);
  const [picked, setPicked] = useState<Drink | null>(null);
  const [next, setNext] = useState<Drink | null>(null);
  const had = picked ?? choices[0] ?? null;
  if (!had) return null;

  const before = fill([had], DAY_GOAL);
  const after = next ? fill([had, next], DAY_GOAL) : before;
  return (
    <div className="mt-5 grid grid-cols-[9.5rem_1fr] items-start gap-x-4 gap-y-5 sm:mt-8 md:grid-cols-[1fr_21rem] md:gap-x-14">
      <div className="md:order-2 md:row-span-2 md:-mt-32">
        <Glass had={had} next={next} before={before} after={after} className="w-full" />
        <p className="text-center text-sm font-medium">컵 하나가 하루 목표예요</p>
        <ButtonLink to={`/cup?d=${had.id}`} variant="accent" className="mt-3 w-full px-1! whitespace-nowrap">
          화면을 컵으로 쓰기
        </ButtonLink>
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-1 text-lg font-bold">아까 뭐 마셨어요?</legend>
        <ul className="border-t border-espresso sm:grid sm:grid-cols-2 sm:gap-x-3">
          {choices.map((d) => {
            const on = d.id === had.id;
            return (
              <li key={d.id} className="border-b border-espresso/25">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setPicked(d);
                    setNext(null);
                  }}
                  className={`min-h-12 w-full px-2 py-1.5 text-left leading-snug press ${on ? "bg-espresso text-white" : "hover:bg-butter"}`}
                >
                  <span className="block font-bold">{d.name}</span>
                  <span className="block text-sm">
                    {brands.find((b) => b.id === d.brandId)?.name}
                    {recent.includes(d.id) && ", 최근에 마심"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div className="col-span-2 md:order-3 md:col-span-1">
        <CupStatus fill={after} />
        <p className="mt-4 mb-1 font-bold">다음 잔을 부어 보세요</p>
        <NextPours catalog={catalog} pours={nextPours(catalog, [had], DAY_GOAL)} next={next} onPour={setNext} />
        <div className="mt-2 [&_*]:text-espresso">
          <GenRankSource catalog={catalog} />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button className="w-full sm:w-auto" onClick={() => onStart(had.id)}>이걸 마셨어요, 다음 잔 고르기</Button>
          <Button variant="outline" className="w-full sm:w-auto" onClick={() => onStart()}>
            다른 음료를 마셨어요
          </Button>
        </div>
      </div>
    </div>
  );
}
