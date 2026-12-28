import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Notice } from "../../components/ui/Notice";
import { Slides } from "../../components/ui/Slides";
import { usePageTitle } from "../../lib/usePageTitle";
import { useAuth } from "../auth/AuthContext";
import { WithCatalog } from "../catalog/CatalogContext";
import { useChanges } from "../catalog/lastSeen";
import type { Catalog, Drink } from "../catalog/types";
import type { Account } from "../profile/types";
import { NotFoundPage } from "../site/InfoPages";
import { DrankSlide } from "./DrankSlide";
import { useDay } from "./dayLog";
import { NextSlide } from "./NextSlide";
import { WeekLog } from "./WeekLog";

// 넘겨 보는 화면마다 주소가 있다: /app, /app/next, /app/week
const TABS = [undefined, "next", "week"];

export function RecommendPage() {
  usePageTitle("내 추천");
  const { account } = useAuth();
  const { tab } = useParams();
  if (!account) return null;
  const index = TABS.indexOf(tab);
  if (index < 0) return <NotFoundPage />;
  return (
    <div className="mx-auto max-w-5xl px-5 pt-5 pb-10 sm:px-8 md:pt-10">
      <h1 className="mb-3 text-2xl font-bold md:text-3xl">{account.nickname} 님의 다음 한 잔</h1>
      <WithCatalog>{(catalog) => <Recommend account={account} catalog={catalog} index={index} />}</WithCatalog>
    </div>
  );
}

function Recommend({ account, catalog, index }: { account: Account; catalog: Catalog; index: number }) {
  const { drinks } = catalog;
  const navigate = useNavigate();
  const { state } = useLocation();
  const [day, setDay] = useDay();
  const consumed = useMemo(() => day.flatMap((id) => drinks.find((d) => d.id === id) ?? []), [day, drinks]);
  const setConsumed = (next: Drink[]) => setDay(next.map((d) => d.id));
  const changes = useChanges(catalog);
  // 방금 기록한 음료. 표시해 두고, 잘못 눌렀으면 되돌린다
  const [fresh, setFresh] = useState(false);
  // 휴대폰에서는 음료를 넣고 나면 선택창을 접는다
  const [picking, setPicking] = useState((state as { pick?: boolean } | null)?.pick ?? false);

  // 보던 높이를 그대로 두고 주소만 바꾼다
  const go = (to: number) => void navigate(["/app", TABS[to]].filter(Boolean).join("/"), { replace: true, state: { keepScroll: true } });
  const add = (d: Drink) => {
    setConsumed([...consumed, d]);
    setFresh(true);
    setPicking(false);
  };

  return (
    <>
      {changes && (
        <div className="mb-3">
          <Notice role="status">
            <strong>GenRank.com에 새 측정이 나왔어요.</strong>{" "}
            {changes.length
              ? changes.map((c) => `${c.name}: AI ${c.from}곳에서 ${c.to}곳`).join(", ")
              : "카페마다 언급한 AI 수는 지난번과 같아요."}
          </Notice>
        </div>
      )}
      <Slides
        label="내 추천"
        index={index}
        onIndex={go}
        slides={[
          {
            id: "drank",
            title: "마신 음료",
            content: (
              <DrankSlide
                catalog={catalog}
                profile={account.profile}
                consumed={consumed}
                fresh={fresh}
                picking={picking || !consumed.length}
                onPicking={setPicking}
                onAdd={add}
                onRemove={(i) => {
                  setConsumed(consumed.filter((_, n) => n !== i));
                  setFresh(false);
                }}
                onNext={() => go(1)}
              />
            ),
          },
          {
            id: "next",
            title: "맞는 다음 잔",
            content: (
              <NextSlide
                account={account}
                catalog={catalog}
                consumed={consumed}
                onDrink={(d) => {
                  add(d);
                  go(0);
                }}
                onPick={() => {
                  setPicking(true);
                  go(0);
                }}
              />
            ),
          },
          { id: "week", title: "지난 7일", content: <WeekLog key={day.join()} catalog={catalog} profile={account.profile} /> },
        ]}
      />
    </>
  );
}
