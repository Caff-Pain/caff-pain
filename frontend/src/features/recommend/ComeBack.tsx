import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { GUEST } from "../auth/guest";
import type { Catalog } from "../catalog/types";
import { type DayLog, readDays } from "./dayLog";
import { toChartDays, WeekChart } from "./WeekChart";

const EXAMPLE = [["starbucks-03"], ["mega-04"], ["paik-08", "starbucks-04"], [], ["compose-06", "mega-08"], ["paik-10"], ["starbucks-11"]];
const LABELS = ["월", "화", "수", "목", "금", "토", "일"];

// 홈에서 보여 주는 지난 7일. 기록이 없으면 예시를 보여 준다
export function ComeBack({ catalog }: { catalog: Catalog }) {
  const { account } = useAuth();
  // 미리 만든 HTML과 같게 그린 다음에 기록을 읽는다
  const [mine, setMine] = useState<DayLog[]>([]);
  useEffect(() => setMine(readDays()), []);

  const own = mine.some((d) => d.ids.length);
  const example = EXAMPLE.map((ids, i) => ({
    label: LABELS[i],
    drinks: ids.flatMap((id) => catalog.drinks.find((d) => d.id === id) ?? []),
  }));
  return (
    <section className="grid gap-x-14 gap-y-8 border-t border-espresso py-14 md:grid-cols-2 md:items-center md:py-20">
      <div>
        <h2 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
          {own ? "지난 7일 동안 이렇게 마셨어요" : "내일 다시 열면 오늘 마신 게 남아 있어요"}
        </h2>
        <ul className="mt-6 border-t border-line">
          <li className="border-b border-line py-3">로그인하지 않아도 7일 동안 기록해요. 서버로 보내지 않고 이 기기에만 저장해요.</li>
          <li className="border-b border-line py-3">최근에 마신 음료가 첫 화면에 먼저 나와서 한 번만 누르면 돼요.</li>
          <li className="border-b border-line py-3">GenRank.com에 새 측정이 나오면, 지난번과 언급 수가 달라진 카페를 알려 줘요.</li>
        </ul>
      </div>
      <div>
        <p className="mb-4 font-bold">{own ? "내 기록" : "일주일을 기록한 예시"}</p>
        <WeekChart days={own ? toChartDays(mine, catalog.drinks) : example} goals={(account ?? GUEST).profile} />
      </div>
    </section>
  );
}
