import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { Button, ButtonLink } from "../../components/ui/Button";
import { RadioGroup } from "../../components/ui/Choice";
import { Notice } from "../../components/ui/Notice";
import { usePageTitle } from "../../lib/usePageTitle";
import { useAuth } from "../auth/AuthContext";
import type { Account, Temp } from "../profile/types";
import { DayReceipt } from "./DayReceipt";
import { DrinkPicker } from "./DrinkPicker";
import { byAiOrder, byFit, judge, remainingAfter, today } from "./recommend";
import { NextSteps, ResultRow, TopResult } from "./ResultCard";
import { WithCatalog } from "../catalog/CatalogContext";
import { useChanges } from "../catalog/lastSeen";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Brand, Catalog, Drink } from "../catalog/types";
import { BrandFit } from "./BrandFit";
import { isWide, JustDrank, moveTo } from "./JustDrank";
import { NoResult } from "./NoResult";
import { recentDrinks, useDay } from "./dayLog";
import { WeekLog } from "./WeekLog";

export function RecommendPage() {
  usePageTitle("내 추천");
  const { account } = useAuth();
  if (!account) return null;
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
      <h1 className="text-3xl font-bold">{account.nickname} 님의 다음 한 잔</h1>
      <WithCatalog>{(catalog) => <Recommend account={account} catalog={catalog} />}</WithCatalog>
    </div>
  );
}

function Recommend({ account, catalog }: { account: Account; catalog: Catalog }) {
  const { brands, drinks } = catalog;
  const { profile } = account;
  const [day, setDay] = useDay();
  const consumed = useMemo(() => day.flatMap((id) => drinks.find((d) => d.id === id) ?? []), [day, drinks]);
  const setConsumed = (next: Drink[]) => setDay(next.map((d) => d.id));
  const [recent] = useState(() => recentDrinks(3).flatMap((id) => drinks.find((d) => d.id === id) ?? []));
  const changes = useChanges(catalog);
  const [applied, setApplied] = useState(false);
  // 오늘만 바꾸는 값. 프로필은 그대로 둔다
  const [temp, setTemp] = useState<Temp>(profile.temp);
  const [maxSizeMl, setMaxSize] = useState<number | null>(profile.maxSizeMl);
  const [lowSugar, setLowSugar] = useState(false);

  const remaining = remainingAfter(profile, consumed);
  const { ai, fit } = useMemo(() => {
    const check = (d: Drink, b: Brand) =>
      judge(d, b, profile, remainingAfter(profile, consumed), { temp, maxSizeMl }, today());
    return { ai: byAiOrder(brands, drinks, check), fit: byFit(brands, drinks, profile, check) };
  }, [brands, consumed, drinks, maxSizeMl, profile, temp]);
  // 방금 기록한 음료. 무엇이 달라졌는지 알리고, 잘못 눌렀으면 되돌린다
  const [justDrank, setJustDrank] = useState<Drink | null>(null);
  const drink = (d: Drink) => {
    setConsumed([...consumed, d]);
    setJustDrank(d);
    setApplied(true);
  };
  // 순서를 바꾼 뒤에만 움직임을 넣는다. 처음 열 때는 바로 보여 준다
  const [switched, setSwitched] = useState(false);
  const results = applied ? fit.results : ai;
  const excluded = applied ? fit.excluded : [];

  const [top, ...rest] = results;
  // 반영하기 전에 맨 위에 있던 음료. 무엇이 달라졌는지 견줘 본다
  const before = applied && ai[0]?.drink.id !== top?.drink.id ? ai[0] : undefined;
  // 휴대폰에서는 음료를 고르면 선택창을 접고 결과로 간다. 넓은 화면에서는 열어 둔다
  const [picking, setPicking] = useState(() => isWide() || !consumed.length);
  const pickerBox = useRef<HTMLDetailsElement>(null);
  const add = (d: Drink) => {
    setConsumed([...consumed, d]);
    setJustDrank(d);
    if (!isWide()) setPicking(false);
  };
  const resultTitle = useRef<HTMLHeadingElement>(null);
  // 오늘 마신 음료를 확인한 뒤, 그만큼 뺀 추천으로 간다
  const showResult = () => {
    setApplied(true);
    setSwitched(true);
    requestAnimationFrame(() => moveTo(resultTitle.current));
  };
  const addMore = () => {
    setPicking(true);
    requestAnimationFrame(() => {
      moveTo(pickerBox.current);
      pickerBox.current?.querySelector("input")?.focus({ preventScroll: true });
    });
  };
  const picker = <DrinkPicker brands={brands} drinks={drinks} recent={recent} onPick={add} />;
  const watchesSugar = profile.health.diabetes !== "none" && profile.health.diabetes !== "no_answer";

  return (
    <>
      <div className="mt-5 space-y-3">
        {changes && (
          <Notice role="status">
            <strong>GenRank.com에 새 측정이 나왔어요.</strong>{" "}
            {changes.length
              ? changes.map((c) => `${c.name}: AI ${c.from}곳에서 ${c.to}곳`).join(", ")
              : "카페마다 언급한 AI 수는 지난번과 같아요."}
          </Notice>
        )}
        {account.guest && (
          <Notice>
            우유 알레르기가 있는 체험 프로필로 보고 있어요.{" "}
            <Link to="/signup" className="font-bold underline underline-offset-4">
              내 정보로 가입하기
            </Link>
          </Notice>
        )}
        {!profile.healthConsent && (
          <Notice kind="warn">건강 정보 수집에 동의하지 않아 알레르기가 추천에 반영되지 않아요.</Notice>
        )}
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[20rem_1fr]">
        <div className="flex flex-col gap-8">
          <JustDrank
            drink={justDrank}
            count={consumed.length}
            applied={applied}
            onNext={showResult}
            onMore={addMore}
            onUndo={() => {
              setConsumed(consumed.slice(0, -1));
              setJustDrank(null);
            }}
          >
            <DayReceipt
              consumed={consumed}
              profile={profile}
              remaining={remaining}
              fresh={!!justDrank}
              onRemove={(i) => {
                setConsumed(consumed.filter((_, n) => n !== i));
                setJustDrank(null);
              }}
            />
          </JustDrank>
          <ButtonLink to="/cup" variant="outline" className="w-full">
            휴대폰을 오늘의 컵으로 쓰기
          </ButtonLink>
          {/* 아직 고른 음료가 없으면 선택창을 맨 앞에 둔다 */}
          <details
            ref={pickerBox}
            open={picking || !consumed.length}
            onToggle={(e) => setPicking(e.currentTarget.open)}
            className={consumed.length ? "" : "order-first"}
          >
            <summary className={consumed.length ? "min-h-11 content-center font-bold underline underline-offset-4" : "hidden"}>
              마신 음료 더 넣기
            </summary>
            <div className={consumed.length ? "mt-3" : ""}>{picker}</div>
          </details>
        </div>

        <section aria-label="추천 결과">
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <div>
              <p className="mb-2 font-bold">오늘 온도</p>
              <RadioGroup
                name="today-temp"
                value={temp}
                onChange={setTemp}
                options={[
                  { value: "any", label: "상관없음" },
                  { value: "hot", label: "따뜻하게" },
                  { value: "ice", label: "아이스로" },
                ]}
              />
            </div>
            <div>
              <p className="mb-2 font-bold">오늘 크기</p>
              <RadioGroup
                name="today-size"
                value={String(maxSizeMl ?? 0)}
                onChange={(v) => setMaxSize(Number(v) || null)}
                options={[
                  { value: "0", label: "상관없음" },
                  { value: "355", label: "355 mL 이하" },
                  { value: "473", label: "473 mL 이하" },
                ]}
              />
            </div>
          </div>

          {lowSugar ? (
            <div className="mt-6 rounded bg-apricot p-6" role="alert">
              <h2 className="text-2xl font-bold">추천을 멈췄어요</h2>
              <p className="mt-2 max-w-prose">
                저혈당일 때는 당류를 줄인 음료가 맞지 않아요. 의료진에게 안내받은 대처를 먼저 해 주세요. 의식이 흐려지거나 나아지지
                않으면 119에 연락하세요.
              </p>
              <Button className="mt-5" onClick={() => setLowSugar(false)}>
                추천 다시 보기
              </Button>
            </div>
          ) : (
            <>
              <Button
                variant={applied ? "outline" : "accent"}
                className="mt-6 min-h-14 w-full text-lg"
                onClick={() => {
                  setApplied(!applied);
                  setSwitched(true);
                }}
              >
                {applied ? "AI 추천 순서로 돌아가기" : "아까 마신 거까지 반영하기"}
              </Button>
              <h2 ref={resultTitle} className="mt-8 mb-3 text-xl font-bold" aria-live="polite">
                {applied ? "나에게 맞는 순서" : "AI가 많이 추천한 카페 순서"}
              </h2>
              {top ? (
                <>
                  {before && (
                    <p className="mb-3 text-mocha">
                      AI 추천 순서의 첫 음료는{" "}
                      <span className="line-through decoration-tangerine decoration-2">{before.drink.name}</span>, 맞는 조건은{" "}
                      {before.passed}개였어요.
                    </p>
                  )}
                  <TopResult key={`top-${applied}`} result={top} catalog={catalog}>
                    <NextSteps result={top} allergies={profile.health.allergies} onDrink={() => drink(top.drink)} />
                  </TopResult>
                  <ul key={`rest-${applied}`} className="mt-3">
                    {rest.map((r, i) => (
                      <ResultRow key={r.drink.id} result={r} order={switched ? i + 1 : undefined} />
                    ))}
                  </ul>
                </>
              ) : (
                <NoResult excluded={excluded} />
              )}
              {excluded.length > 0 && (
                <details className="mt-4 rounded border border-[#c9b5ab] px-4">
                  <summary className="min-h-11 content-center font-bold">알레르기 때문에 뺀 음료 {excluded.length}개</summary>
                  <ul className="pb-4">
                    {excluded.map((r) => (
                      <li key={r.drink.id} className="py-1">
                        {r.brand.name} {r.drink.name}: {r.checks[2].value}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {watchesSugar && (
                <Button variant="quiet" className="mt-4 px-0!" onClick={() => setLowSugar(true)}>
                  지금 저혈당 증상이 있어요
                </Button>
              )}
            </>
          )}

          {!lowSugar && applied && <BrandFit catalog={catalog} all={fit.all} />}
          <p className="mt-8 mb-1 text-sm text-mocha">
            알레르기 성분은 매장에서 섞일 수 있으니 주문할 때 다시 확인해 주세요.
          </p>
          <GenRankSource catalog={catalog} />
        </section>
      </div>
      <WeekLog catalog={catalog} profile={profile} />
    </>
  );
}
