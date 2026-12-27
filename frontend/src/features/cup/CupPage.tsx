import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "../../components/ui/Button";
import { drinkColor } from "../../components/ui/DrinkIcon";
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
import { CupStatus } from "./CupStatus";
import { fill, nextPours } from "./fill";
import { Liquid } from "./Liquid";
import { NextPours } from "./NextPours";
import { useTilt } from "./useTilt";

// 하루 목표를 나타내는 선의 높이. 위쪽은 넘쳤을 때 차오르는 자리다
const LINE = 0.6;

// 휴대폰에서는 두 버튼이 한 줄을 똑같이 나눠 쓴다
const HALF = "flex-1 px-1! whitespace-nowrap sm:flex-none sm:px-5!";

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
  useEffect(() => {
    const today = readDay();
    setShared(query);
    setSaved(today);
    setIds(query ? query.split(",").slice(0, 10) : today);
  }, [query]);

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

  return (
    <div className="bg-honey">
      <div className="relative flex min-h-[calc(100svh-4rem)] flex-col">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto w-full max-w-5xl px-5 pt-5 sm:px-8">
          <div className="w-fit bg-honey px-3 py-2 -ml-3">
            <h1 className="font-bold">{shared ? "이렇게 마신 날의 컵" : "오늘의 컵"}</h1>
            <div className="mt-1">
              <CupStatus fill={after} />
            </div>
          </div>
        </div>
        <Tank before={before.ratio} after={after.ratio} had={had.at(-1) ?? null} next={next} />
        <div className="relative bg-white">
          <div className="mx-auto w-full max-w-5xl px-5 py-4 sm:px-8">
            {had.length ? (
              <NextPours catalog={catalog} pours={nextPours(catalog, had, goal)} next={next} onPour={setNext} />
            ) : (
              <div>
                <p className="mb-2 font-bold">아까 마신 음료를 부어 보세요</p>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {find(START_DRINKS).map((d) => (
                    <li key={d.id}>
                      <Button variant="outline" className="h-full w-full px-2! leading-snug" onClick={() => setIds([d.id])}>
                        {d.name}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {had.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {(shared || cupIds.join() !== saved.join()) && (
                  <Button variant="accent" className="w-full sm:w-auto" onClick={record}>
                    {next ? "이것도 마셨어요" : "이걸 마셨어요"}
                  </Button>
                )}
                <Button variant="outline" className={HALF} onClick={() => start()}>
                  맞는 다음 잔 찾기
                </Button>
                <ShareButton className={HALF} path={`/cup?d=${cupIds.join(",")}`} text={`내 컵이 하루 목표의 ${Math.round(after.ratio * 100)}%까지 찼어요.`} />
              </div>
            )}
            <p role="status" className="mt-2 font-bold empty:hidden">
              {said}
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white">
        <div className="mx-auto max-w-5xl space-y-1 border-t border-line px-5 py-6 text-sm text-mocha sm:px-8">
          <p>
            점선이 하루 목표(당류 {goal.sugarG} g, 카페인 {goal.caffeineMg} mg)예요. 둘 중 더 많이 찬 쪽의 높이로 그려요. 음료의 부피가 아니에요.
          </p>
          <p>
            알레르기는 이 컵에 들어 있지 않아요. 음료 수치는 <Link to="/brands" className="underline underline-offset-4">카페별 음료</Link>에서 볼 수 있어요.
          </p>
          <GenRankSource catalog={catalog} />
        </div>
      </div>
    </div>
  );
}

// 화면 너비만큼 넓은 컵
function Tank({ before, after, had, next }: { before: number; after: number; had: Drink | null; next: Drink | null }) {
  const area = useRef<HTMLDivElement>(null);
  const wake = useRef(() => {});
  const { angle, ask, allow, denied } = useTilt(wake);
  const [size, setSize] = useState({ w: 390, h: 380 });
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const color = drinkColor(had?.name ?? "");
  const level = (n: number) => Math.min(n * LINE, 0.86);
  return (
    <div ref={area} className="relative min-h-96 flex-1 overflow-hidden">
      <svg viewBox={`0 0 ${size.w} ${size.h}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
        <Liquid
          box={{ x: 0, y: 0, ...size }}
          levels={[level(before), level(after)]}
          colors={[color, next ? drinkColor(next.name) : color]}
          ice={(next ?? had)?.temp === "ice" ? Math.min(72, size.w * 0.16) : 0}
          angle={angle}
          wake={wake}
        />
      </svg>
      {/* 밝은 바탕에서도, 진한 커피 위에서도 보이게 두 색으로 긋는다 */}
      <div
        className="absolute inset-x-0 h-[3px] bg-[repeating-linear-gradient(90deg,var(--color-espresso)_0_10px,#fff_10px_16px)]"
        style={{ top: `${(1 - LINE) * 100}%` }}
      >
        <span className="absolute right-3 -top-4 bg-espresso px-2 py-1 text-sm font-bold text-white">하루 목표</span>
      </div>
      {ask && (
        <Button className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap" onClick={() => void allow()}>
          휴대폰을 기울여 보기
        </Button>
      )}
      {denied && (
        <p role="status" className="absolute inset-x-5 bottom-4 bg-white px-3 py-2 text-sm">
          기울기를 읽지 못했어요. 컵은 그대로 쓸 수 있어요. 다시 켜려면 새로고침한 뒤 허용을 눌러 주세요.
        </p>
      )}
    </div>
  );
}
