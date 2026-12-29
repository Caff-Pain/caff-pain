import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button, ButtonLink } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Notice } from "../../components/ui/Notice";
import { usePageTitle } from "../../lib/usePageTitle";
import { useAuth } from "../auth/AuthContext";
import { WithCatalog } from "../catalog/CatalogContext";
import { DrinkFinder } from "../catalog/DrinkFinder";
import { GenRankSource } from "../catalog/GenRankLink";
import { useChanges } from "../catalog/lastSeen";
import type { Catalog, Drink } from "../catalog/types";
import { fill, goalOf } from "../cup/fill";
import { TodayCup } from "../cup/TodayCup";
import { countDrinks, today, useLog } from "../log/dayLog";
import { Intro } from "./Intro";
import { LowSugar } from "./LowSugar";
import { PourDialog } from "./PourDialog";
import { suggest } from "./suggest";
import { SuggestList } from "./SuggestList";

const TEMPS = [
  { id: "hot", label: "Hot" },
  { id: "ice", label: "Ice" },
] as const;

// 첫 화면. 왼쪽은 오늘의 컵, 오른쪽은 다음 음료. 휴대폰에서는 컵 아래로 내리면 다음 음료가 나온다
export function HomePage() {
  usePageTitle();
  // 미리 만든 HTML과 같게 그린 다음에 주소를 확인한다
  const [withdrawn, setWithdrawn] = useState(false);
  useEffect(() => setWithdrawn(new URLSearchParams(window.location.search).has("withdrawn")), []);
  return (
    <>
      {withdrawn && (
        <div className="px-5 py-4 sm:px-8">
          <Notice role="status">탈퇴했어요. 저장된 정보를 모두 지웠어요.</Notice>
        </div>
      )}
      <Intro>
        <WithCatalog>{(catalog) => <Home catalog={catalog} />}</WithCatalog>
      </Intro>
    </>
  );
}

function Home({ catalog }: { catalog: Catalog }) {
  const { account } = useAuth();
  const profile = account?.profile;
  const log = useLog();
  const [params] = useSearchParams();
  // /?d=음료,음료 는 다른 사람이 공유한 컵
  const query = params.get("d");
  const [shared, setShared] = useState<string[] | null>(null);
  useEffect(() => setShared(query ? query.split(",").slice(0, 10) : null), [query]);

  const [temp, setTemp] = useState<Drink["temp"]>("ice");
  useEffect(() => {
    if (profile && profile.temp !== "any") setTemp(profile.temp);
  }, [profile]);
  const [picked, setPicked] = useState<Drink | null>(null);
  const [finding, setFinding] = useState(false);
  const [words, setWords] = useState("");
  const next = useRef<HTMLElement>(null);

  const goal = goalOf(profile);
  const avoid = profile?.health.allergies ?? [];
  const find = (ids: string[]) => ids.flatMap((id) => catalog.drinks.find((d) => d.id === id) ?? []);
  const had = find(shared ?? log.of(today()).map((e) => e.id));
  const used = fill(had, goal);
  const times = countDrinks(log.days);
  const changes = useChanges(catalog);

  const toNext = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    next.current?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  };

  return (
    <>
      {!!changes?.length && (
        <div className="bg-butter px-5 py-3 sm:px-8" role="status">
          <strong>GenRank.com에 새 측정이 나왔어요.</strong> {changes.map((c) => `${c.name}: AI ${c.from}곳에서 ${c.to}곳`).join(", ")}
        </div>
      )}
      <div className="home">
        <section className="home-cup" aria-label={shared ? "공유받은 컵" : "오늘의 컵"}>
          <h1 className={shared ? "" : "sr-only"}>{shared ? "이렇게 마신 날의 컵이에요" : "오늘의 카페인과 당류, 다음 카페 음료"}</h1>
          <TodayCup fill={used} last={had.at(-1) ?? null} goal={goal} />
          {shared ? (
            <div className="home-down">
              <ButtonLink to="/">내 컵 채우기</ButtonLink>
            </div>
          ) : (
            <button type="button" onClick={toNext} className="home-down press phone-only">
              {had.length ? "다음 음료 추천" : "아까 마신 음료 고르기"}
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>
          )}
        </section>

        <section ref={next} className="home-next" aria-labelledby="next-title">
          <h2 id="next-title">{had.length ? "다음 음료 추천" : "아까 마신 음료부터 눌러 주세요"}</h2>
          <div className="temps phone-only" role="group" aria-label="온도">
            {TEMPS.map((t) => (
              <button key={t.id} type="button" aria-pressed={temp === t.id} onClick={() => setTemp(t.id)} className={`temp temp-${t.id}`}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="home-lists">
            {TEMPS.map((t) => (
              <div key={t.id} className={temp === t.id ? "" : "pc-only"}>
                <h3 className={`temp temp-${t.id} pc-only`}>{t.label}</h3>
                <SuggestList
                  list={suggest(catalog, { temp: t.id, used, goal, health: profile?.health ?? null, times, maxSizeMl: profile?.maxSizeMl ?? null })}
                  onPick={(s) => setPicked(s.drink)}
                />
              </div>
            ))}
          </div>
          <form
            role="search"
            className="home-search"
            onSubmit={(e) => {
              e.preventDefault();
              setFinding(true);
            }}
          >
            <input type="search" value={words} onChange={(e) => setWords(e.target.value)} aria-label="음료나 카페 이름" placeholder="다른 음료 검색" />
            <Button type="submit" className="min-h-11!">
              찾기
            </Button>
          </form>
          {profile && (
            <p className="mt-3 text-sm">
              {!profile.healthConsent
                ? "건강 정보에 동의하지 않아 알레르기를 거르지 않아요. "
                : avoid.length
                  ? `${avoid.join(", ")}: 들어 있거나 섞일 수 있는 음료를 뺐어요. `
                  : "피할 성분을 정하지 않았어요. "}
              {(!profile.sugarGoalG || !profile.caffeineGoalMg) && "정하지 않은 목표는 예시 값으로 계산해요. "}
              <Link to="/app/settings" className="font-bold underline underline-offset-4">
                바꾸기
              </Link>
            </p>
          )}
          {profile && <LowSugar health={profile.health} />}
          <div className="home-source">
            <GenRankSource catalog={catalog} />
            <p className="text-sm text-mocha">알레르기 성분은 매장에서 섞일 수 있으니 주문할 때 다시 확인해 주세요.</p>
          </div>
        </section>
      </div>

      {finding && (
        <Modal label="음료 찾기" wide onClose={() => setFinding(false)}>
          <DrinkFinder
            catalog={catalog}
            title="음료 찾기"
            initial={words}
            onPick={(d) => {
              setFinding(false);
              setPicked(d);
            }}
          />
        </Modal>
      )}
      {picked && (
        <PourDialog
          key={picked.id}
          catalog={catalog}
          drink={picked}
          had={shared ? find(log.of(today()).map((e) => e.id)) : had}
          goal={goal}
          avoid={avoid}
          onAdd={() => log.add(picked.id)}
          onClose={() => setPicked(null)}
        />
      )}
    </>
  );
}
