import { type RefObject, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "../../components/ui/Button";
import { usePageTitle } from "../../lib/usePageTitle";
import { DAY_GOAL } from "../after/after";
import { ShareButton } from "../after/ShareButton";
import { useAuth } from "../auth/AuthContext";
import { WithCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog, Drink } from "../catalog/types";
import { readDay, writeDay } from "../recommend/dayLog";
import { START_DRINKS } from "../recommend/QuickStart";
import { useStart } from "../recommend/useStart";
import { layerColors } from "./colors";
import { CupStatus, say, used } from "./CupStatus";
import { DrinkTile } from "./DrinkTile";
import { type Fill, fill, nextPours } from "./fill";
import { Liquid } from "./Liquid";
import { NextPours } from "./NextPours";
import { Steps } from "./Steps";
import { useSteps } from "./useSteps";
import { useTilt } from "./useTilt";

// 하루 목표를 나타내는 선의 높이. 위쪽은 넘쳤을 때 차오르는 자리다
const LINE = 0.6;

// 화면 전체가 오늘의 컵이 된다. /cup은 오늘 내 기록, /cup?d=음료,음료는 공유한 컵
export function CupPage() {
  usePageTitle("오늘의 컵");
  return <WithCatalog>{(catalog) => <BigCup catalog={catalog} />}</WithCatalog>;
}

function BigCup({ catalog }: { catalog: Catalog }) {
  const { drinks } = catalog;
  const { account } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const start = useStart();
  // 미리 만든 HTML과 같게 빈 컵을 그린 다음에 주소와 기록을 읽는다
  const [shared, setShared] = useState<string | null>(null);
  const query = params.get("d");
  const [ids, setIds] = useState<string[]>([]);
  const [next, setNext] = useState<Drink | null>(null);
  const [said, setSaid] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const { step, go, advance, showCup, nextRef, cupRef } = useSteps();
  useEffect(() => {
    const today = readDay();
    setShared(query);
    setSaved(today);
    setIds(query ? query.split(",").slice(0, 10) : today);
    // 이미 마신 것이 있으면 바로 다음 잔을 묻는다
    if (query || today.length) go("next");
  }, [query]);

  const wake = useRef(() => {});
  const { angle, ask, allow, denied } = useTilt(wake);

  const profile = account?.profile;
  const goal = {
    sugarG: profile?.sugarGoalG || DAY_GOAL.sugarG,
    caffeineMg: profile?.caffeineGoalMg || DAY_GOAL.caffeineMg,
  };
  const find = (list: string[]) => list.flatMap((id) => drinks.find((d) => d.id === id) ?? []);
  const had = find(ids);
  const before = fill(had, goal);
  const after = next ? fill([...had, next], goal) : before;
  const over = after.over.length > 0;
  useEffect(() => {
    // 넘치면 손에도 알린다. 진동이 없는 기기에서는 아무 일도 없다
    if (over && next) navigator.vibrate?.([60, 40, 120]);
  }, [over, next]);

  const record = () => {
    const cup = [...had, ...(next ? [next] : [])].map((d) => d.id);
    const today = shared ? [...readDay(), ...cup] : cup;
    writeDay(today);
    setSaved(today);
    setNext(null);
    setSaid("오늘 마신 것으로 기록했어요.");
    if (shared) void navigate("/cup", { replace: true });
    else setIds(cup);
  };
  const cupIds = [...had, ...(next ? [next] : [])].map((d) => d.id);

  const recordable = shared || cupIds.join() !== saved.join();

  return (
    <div ref={cupRef} className="flex min-h-[calc(100svh-4rem-1px)] scroll-mt-16 flex-col">
      <h1 className="sr-only">{shared ? "이렇게 마신 날의 컵" : "오늘의 컵"}</h1>
      <CupStatus fill={after} />
      <Tank before={before} after={after} had={had.at(-1) ?? null} next={next} angle={angle} wake={wake} title={shared ? "이렇게 마신 날의 컵" : "오늘의 컵"} onAllow={ask && had.length ? () => void allow() : undefined} />
      <div className="bg-butter">
        <div className="mx-auto w-full max-w-5xl px-5 py-3 sm:px-8 md:py-6">
          {denied && (
            <p role="status" className="mb-3 text-sm">
              기울기를 읽지 못했어요. 컵은 그대로 쓸 수 있어요. 다시 켜려면 새로고침한 뒤 허용을 눌러 주세요.
            </p>
          )}
          <Steps
            step={had.length ? step : "had"}
            had={had.length ? `${had.at(-1)?.name}${had.length > 1 ? ` 외 ${had.length - 1}잔` : ""}` : null}
            next={next?.name ?? null}
            onStep={go}
            // 이미 기록한 음료나 공유받은 컵은 여기서 바꾸지 않는다
            canChange={!shared && !saved.length}
            nextRef={nextRef}
          />
          <div key={step} className={had.length ? "animate-rise" : ""}>
            {had.length && step === "next" ? (
              <NextPours
                catalog={catalog}
                pours={nextPours(catalog, had, goal)}
                next={next}
                onPour={(d) => {
                  setNext(d);
                  showCup();
                }}
                wide
              />
            ) : (
              <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {find(START_DRINKS).map((d) => (
                  <li key={d.id}>
                    <DrinkTile
                      className="h-full"
                      drink={d}
                      note={catalog.brands.find((b) => b.id === d.brandId)?.name}
                      on={d.id === had[0]?.id}
                      onClick={() => {
                        setIds([d.id]);
                        setNext(null);
                        advance();
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
          {!had.length && (
            <Button variant="outline" className="mt-3 w-full md:w-auto" onClick={() => start()}>
              다른 음료 찾기
            </Button>
          )}
          {had.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2 md:flex">
              {recordable && (
                <Button className="px-1! md:px-5!" onClick={record}>
                  {next ? "이것도 마셨어요" : "이걸 마셨어요"}
                </Button>
              )}
              <Button variant={recordable ? "outline" : "primary"} className="px-1! md:px-5!" onClick={() => start()}>
                맞는 다음 잔 찾기
              </Button>
              {/* 휴대폰에서는 기록하고 나면 그 자리에 공유 버튼이 나온다 */}
              <div className={`${recordable ? "hidden md:grid" : "grid"} md:flex md:items-center md:gap-3`}>
                <ShareButton
                  className="px-1! md:px-5!"
                  path={`/cup?d=${cupIds.join(",")}`}
                  text={`내 컵이 하루 목표의 ${Math.round(after.ratio * 100)}%까지 찼어요.`}
                />
              </div>
            </div>
          )}
          <p role="status" className="mt-2 text-sm font-bold empty:hidden">
            {said}
          </p>
          <div className="mt-3 text-[.8125rem] text-mocha [&_p]:text-[.8125rem]">
            <p>
              점선은 하루 목표(당류 {goal.sugarG} g, 카페인 {goal.caffeineMg} mg)예요. 알레르기는 들어 있지 않아요.
              {after.partial && " 카페가 공개하지 않은 수치는 빠져 있어요."}
            </p>
            <GenRankSource catalog={catalog} />
          </div>
        </div>
      </div>
    </div>
  );
}

// 화면 너비만큼 넓은 컵
function Tank({ before, after, had, next, angle, wake, title, onAllow }: {
  before: Fill;
  after: Fill;
  had: Drink | null;
  next: Drink | null;
  angle: RefObject<number>;
  wake: RefObject<() => void>;
  title: string;
  // 기울기를 허용받아야 하는 휴대폰에서만 있다
  onAllow?: () => void;
}) {
  const area = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 390, h: 340 });
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const level = (n: number) => Math.min(n * LINE, 0.86);
  // 글은 얼음과 겹치지 않게, 많이 찼으면 아래쪽에 쓴다
  const big = Math.min(44, size.w * 0.088);
  const top = after.ratio < 0.5 ? 0 : size.h - big - 86;
  const left = Math.max(20, (size.w - 1024) / 2 + 32);
  return (
    <div ref={area} className="relative min-h-60 flex-1 overflow-hidden bg-honey">
      <svg viewBox={`0 0 ${size.w} ${size.h}`} className="absolute inset-0 size-full" aria-hidden="true">
        <Liquid
          box={{ x: 0, y: 0, ...size }}
          levels={[level(before.ratio), level(after.ratio)]}
          colors={layerColors(had, next)}
          ice={(next ?? had)?.temp === "ice" ? Math.min(72, size.w * 0.16) : 0}
          angle={angle}
          wake={wake}
          label={
            <g transform={`translate(${left} ${top})`}>
              <text y="34" fontSize="16" fontWeight="700">
                {title}
              </text>
              <text y={40 + big} fontSize={big} fontWeight="800" letterSpacing="-0.8">
                {say(after).join(" ")}
              </text>
              <text y={67 + big} fontSize="15">
                {after.ratio > 0 && used(after)}
              </text>
            </g>
          }
        />
      </svg>
      {/* 밝은 바탕에서도, 진한 커피 위에서도 보이게 두 색으로 긋는다 */}
      <div
        className="absolute inset-x-0 h-[3px] bg-[repeating-linear-gradient(90deg,var(--color-espresso)_0_10px,#fff_10px_16px)]"
        style={{ top: `${(1 - LINE) * 100}%` }}
      >
        <span className="absolute -top-4 right-3 bg-espresso px-2 pt-[5px] pb-[3px] text-sm font-bold text-white">하루 목표</span>
      </div>
      {onAllow && (
        <Button variant="accent" className="absolute top-3 right-3 min-h-11! px-4!" onClick={onAllow}>
          휴대폰을 기울여 보기
        </Button>
      )}
    </div>
  );
}
