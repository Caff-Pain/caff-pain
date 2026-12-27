import type { Catalog } from "../catalog/types";
import type { Profile } from "../profile/types";
import { readDays } from "./dayLog";
import { toChartDays, WeekChart } from "./WeekChart";

// 추천 화면의 지난 7일
export function WeekLog({ catalog, profile }: { catalog: Catalog; profile: Profile }) {
  const days = toChartDays(readDays(), catalog.drinks);
  return (
    <section className="mt-14 max-w-xl border-t border-espresso pt-8">
      <h2 className="mb-4 text-xl font-bold">지난 7일</h2>
      {days.some((d) => d.drinks.length) ? (
        <WeekChart days={days} goals={profile} />
      ) : (
        <p>마신 음료를 기록하면 7일 동안 여기에서 볼 수 있어요.</p>
      )}
      <p className="mt-2 text-sm text-mocha">이 기기에만 저장하고, 7일이 지난 기록은 지워요.</p>
    </section>
  );
}
