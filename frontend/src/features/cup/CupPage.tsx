import { type RefObject, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Button } from "../../components/ui/Button";
import { usePageTitle } from "../../lib/usePageTitle";
import { DAY_GOAL, type Goal } from "../after/after";
import { ShareButton } from "../after/ShareButton";
import { useAuth } from "../auth/AuthContext";
import { WithCatalog } from "../catalog/CatalogContext";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Catalog, Drink } from "../catalog/types";
import { readDay, writeDay } from "../recommend/dayLog";
import { START_DRINKS } from "../recommend/QuickStart";
import { useStart } from "../recommend/useStart";
import { amounts, CupStatus, say, sayAll } from "./CupStatus";
import { DrinkTile } from "./DrinkTile";
import { type Fill, fill, nextPours } from "./fill";
import { Halves } from "./Halves";
import { NextPours } from "./NextPours";
import { Steps } from "./Steps";
import { useSteps } from "./useSteps";
import { useTilt } from "./useTilt";

// 하루 목표를 나타내는 선의 높이. 위쪽은 넘쳤을 때 차오르는 자리다
const LINE = 0.56;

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
      <CupStatus fill={after} goal={goal} />
      <Tank before={before} after={after} goal={goal} drink={next ?? had.at(-1) ?? null} angle={angle} wake={wake} onAllow={ask && had.length ? () => void allow() : undefined} />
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
                  text={`오늘의 컵, 하루 목표 가운데 ${sayAll(after, goal)}`}
                />
              </div>
            </div>
          )}
          <p role="status" className="mt-2 text-sm font-bold empty:hidden">
            {said}
          </p>
          <div className="mt-3 text-[.8125rem] text-mocha [&_p]:text-[.8125rem]">
            <p>
              점선은 하루 목표(카페인 {goal.caffeineMg} mg, 당류 {goal.sugarG} g)예요. 알레르기는 들어 있지 않아요.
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
function Tank({ before, after, goal, drink, angle, wake, onAllow }: {
  before: Fill;
  after: Fill;
  goal: Goal;
  drink: Drink | null;
  angle: RefObject<number>;
  wake: RefObject<() => void>;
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
  // 목표를 넘으면 선 위로 차오르되, 많이 넘을수록 천천히 올라 화면을 벗어나지 않는다
  const level = (n: number) => (n <= 1 ? n * LINE : LINE + 0.3 * (1 - Math.exp(1 - n)));
  const side = Math.max(20, (size.w - 1024) / 2 + 32);
  return (
    <div ref={area} className="relative min-h-60 flex-1 overflow-hidden bg-honey">
      <svg viewBox={`0 0 ${size.w} ${size.h}`} className="absolute inset-0 size-full" aria-hidden="true">
        <Halves
          box={{ x: 0, y: 0, ...size }}
          before={before}
          after={after}
          level={level}
          ice={drink?.temp === "ice" ? Math.min(64, size.w * 0.12) : 0}
          iceAt={0.83}
          angle={angle}
          wake={wake}
          label={(s, half) => {
            const a = amounts(after, goal, s.id);
            const big = Math.min(44, size.w * (a.used > a.goal ? 0.06 : 0.088));
            return (
              <g transform={`translate(${s.id === "caffeine" ? side : half.x + 20} 0)`}>
                <text y="27" fontSize="16" fontWeight="700">
                  {s.name}
                </text>
                <text y={30 + big} fontSize={big} fontWeight="800" letterSpacing="-0.8">
                  {say(after, goal, s)}
                </text>
                <text y={49 + big} fontSize="14">
                  {a.used}/{a.goal} {s.unit}
                </text>
              </g>
            );
          }}
        />
        <path d={`M${size.w / 2} 0V${size.h}`} stroke="#24130e" strokeWidth="4" />
      </svg>
      {!drink && <p className="absolute inset-x-0 bottom-[22%] text-center"><span className="bg-honey px-3 text-2xl font-extrabold">아직 비어 있어요</span></p>}
      {/* 밝은 바탕에서도, 진한 커피 위에서도 보이게 두 색으로 긋는다 */}
      <div
        className="absolute inset-x-0 h-[3px] bg-[repeating-linear-gradient(90deg,var(--color-espresso)_0_10px,#fff_10px_16px)]"
        style={{ top: `${(1 - LINE) * 100}%` }}
      >
        <span className="absolute -top-4 right-3 bg-espresso px-2 pt-[5px] pb-[3px] text-sm font-bold text-white">하루 목표</span>
      </div>
      {onAllow && (
        <Button variant="outline" className="absolute bottom-3 left-1/2 min-h-11! -translate-x-1/2 bg-white! px-4! whitespace-nowrap" onClick={onAllow}>
          휴대폰을 기울여 보기
        </Button>
      )}
    </div>
  );
}
