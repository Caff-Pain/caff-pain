import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Button } from "../../components/ui/Button";
import { RadioGroup } from "../../components/ui/Choice";
import { Notice } from "../../components/ui/Notice";
import { GenRankSource } from "../catalog/GenRankLink";
import type { Brand, Catalog, Drink } from "../catalog/types";
import type { Account, Temp } from "../profile/types";
import { BrandFit } from "./BrandFit";
import { NoResult } from "./NoResult";
import { byAiOrder, byFit, judge, remainingAfter, today } from "./recommend";
import { NextSteps, TopResult } from "./ResultCard";

// 오늘 마신 만큼 빼고 고른 다음 잔
export function NextSlide({
  account,
  catalog,
  consumed,
  onDrink,
  onPick,
}: {
  account: Account;
  catalog: Catalog;
  consumed: Drink[];
  onDrink: (drink: Drink) => void;
  onPick: () => void;
}) {
  const { brands, drinks } = catalog;
  const { profile } = account;
  // 오늘만 바꾸는 값. 프로필은 그대로 둔다
  const [temp, setTemp] = useState<Temp>(profile.temp);
  const [maxSizeMl, setMaxSize] = useState<number | null>(profile.maxSizeMl);
  const [lowSugar, setLowSugar] = useState(false);
  const [brandId, setBrandId] = useState<string | null>(null);

  const { ai, fit } = useMemo(() => {
    const left = remainingAfter(profile, consumed);
    const check = (d: Drink, b: Brand) => judge(d, b, profile, left, { temp, maxSizeMl }, today());
    return { ai: byAiOrder(brands, drinks, check)[0], fit: byFit(brands, drinks, profile, check) };
  }, [brands, consumed, drinks, maxSizeMl, profile, temp]);
  const best = fit.results[0];
  const shown = fit.results.find((r) => r.brand.id === brandId) ?? best;
  const watchesSugar = profile.health.diabetes !== "none" && profile.health.diabetes !== "no_answer";

  if (lowSugar) {
    return (
      <div className="rounded bg-apricot p-6" role="alert">
        <h2 className="text-2xl font-bold">추천을 멈췄어요</h2>
        <p className="mt-2 max-w-prose">
          저혈당일 때는 당류를 줄인 음료가 맞지 않아요. 의료진에게 안내받은 대처를 먼저 해 주세요. 의식이 흐려지거나 나아지지 않으면
          119에 연락하세요.
        </p>
        <Button className="mt-5" onClick={() => setLowSugar(false)}>
          추천 다시 보기
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-x-12 gap-y-5 md:grid-cols-[18rem_1fr]">
      <div className="space-y-3">
        <div className="grid grid-cols-[2.5rem_1fr] items-center gap-y-2 md:block md:space-y-2">
          <p className="font-bold">온도</p>
          <RadioGroup
            compact
            name="today-temp"
            value={temp}
            onChange={setTemp}
            options={[
              { value: "any", label: "상관없음" },
              { value: "hot", label: "따뜻하게" },
              { value: "ice", label: "아이스로" },
            ]}
          />
          <p className="font-bold md:pt-2">크기</p>
          <RadioGroup
            compact
            name="today-size"
            value={String(maxSizeMl ?? 0)}
            onChange={(v) => setMaxSize(Number(v) || null)}
            options={[
              { value: "0", label: "상관없음" },
              { value: "355", label: "355 mL까지" },
              { value: "473", label: "473 mL까지" },
            ]}
          />
        </div>
        {!profile.healthConsent && <Notice kind="warn">건강 정보 수집에 동의하지 않아 알레르기가 추천에 반영되지 않아요.</Notice>}
      </div>

      <section aria-label="추천 결과" className="min-w-0">
        <h2 className="text-xl font-bold">나에게 맞는 순서</h2>
        <p className="mt-1 text-sm text-mocha">
          {consumed.length ? (
            `오늘 마신 ${consumed.length}잔을 빼고 골랐어요.`
          ) : (
            <button type="button" onClick={onPick} className="font-bold text-espresso underline underline-offset-4">
              아까 마신 음료를 넣으면 그만큼 빼고 골라요
            </button>
          )}
        </p>
        {shown ? (
          <>
            <BrandFit catalog={catalog} fit={fit} selected={shown.brand.id} onSelect={setBrandId} />
            <div className="mt-3" aria-live="polite">
              <TopResult key={shown.drink.id} result={shown} catalog={catalog}>
                <NextSteps result={shown} allergies={profile.health.allergies} onDrink={() => onDrink(shown.drink)} />
              </TopResult>
            </div>
          </>
        ) : (
          <div className="mt-3">
            <NoResult />
          </div>
        )}
        {ai && best && ai.drink.id !== best.drink.id && (
          <p className="mb-3 text-sm">
            AI가 많이 추천한 카페부터 보면 첫 음료는{" "}
            <span className="line-through decoration-tangerine decoration-2">{ai.drink.name}</span>, 맞는 조건은 {ai.passed}개예요.
          </p>
        )}
        {fit.excluded.length > 0 && (
          <details className="mt-2 rounded border border-[#c9b5ab] px-4">
            <summary className="min-h-11 content-center font-bold">알레르기 때문에 뺀 음료 {fit.excluded.length}개</summary>
            <ul className="pb-4">
              {fit.excluded.map((r) => (
                <li key={r.drink.id} className="py-1">
                  {r.brand.name} {r.drink.name}: {r.checks[2].value}
                </li>
              ))}
            </ul>
          </details>
        )}
        {watchesSugar && (
          <Button variant="quiet" className="mt-3 px-0!" onClick={() => setLowSugar(true)}>
            지금 저혈당 증상이 있어요
          </Button>
        )}
        {account.guest && (
          <p className="mt-4 text-sm text-mocha">
            우유 알레르기가 있고 아이스를 고르는 체험 프로필이에요.{" "}
            <Link to="/signup" className="font-bold text-espresso underline underline-offset-4">
              내 정보로 가입하기
            </Link>
          </p>
        )}
        <p className="mt-2 mb-1 text-sm text-mocha">알레르기 성분은 매장에서 섞일 수 있으니 주문할 때 다시 확인해 주세요.</p>
        <GenRankSource catalog={catalog} />
      </section>
    </div>
  );
}
