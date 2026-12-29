import type { ReactNode } from "react";
import { Page } from "../../components/layout/Page";
import { ButtonLink } from "../../components/ui/Button";
import { NoResult } from "../home/NoResult";
import { useCatalog } from "./CatalogContext";
import { Loading, LoadError, NoData, SavedNotice } from "./DataStates";
import { weeks } from "./format";

// 자료가 없거나 늦을 때의 안내를 미리 볼 수 있다. 실제 화면과 같은 부품을 그대로 쓴다
export function StatesPage() {
  const { catalog, retry } = useCatalog();
  const rows: { when: string; does: string; shows: ReactNode }[] = [
    {
      when: "응답이 4초 넘게 걸릴 때",
      does: "멈춘 게 아니라 기다리는 중이라고 알려요. 저장해 둔 자료가 있으면 먼저 보여 줘요.",
      shows: <Loading slow />,
    },
    {
      when: "새 자료를 받지 못했을 때",
      does: "마지막으로 받은 자료와 그 측정 주를 보여 줘요. 추천은 그대로 쓸 수 있어요.",
      shows: <SavedNotice failed week={catalog ? weeks(catalog) : "지난"} onRetry={retry} />,
    },
    {
      when: "저장해 둔 자료도 없을 때",
      does: "20초 안에 답이 없으면 기다리기를 멈추고 까닭을 알려요.",
      shows: <LoadError message="서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요." onRetry={retry} />,
    },
    {
      when: "GenRank.com 결과가 비었을 때",
      does: "빈 화면을 두지 않고, 다시 확인할 수 있게 해요.",
      shows: <NoData onRetry={retry} />,
    },
    {
      when: "하루 목표나 피할 성분 때문에 권할 음료가 없을 때",
      does: "조건에 안 맞는 음료를 억지로 추천하지 않아요.",
      shows: <NoResult />,
    },
  ];
  return (
    <Page title="자료가 없거나 늦을 때" lead="이럴 때 화면에 나오는 안내를 그대로 옮겨 놓았어요. 지금 오류가 난 것은 아니에요.">
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.when} className="grid gap-x-10 gap-y-4 py-7 md:grid-cols-[17rem_1fr] md:items-center">
            <div>
              <h2 className="text-lg font-bold">{r.when}</h2>
              <p className="mt-1 text-mocha">{r.does}</p>
            </div>
            <div>{r.shows}</div>
          </li>
        ))}
      </ul>
      <ButtonLink to="/" variant="outline" className="mt-6">
        첫 화면으로 가기
      </ButtonLink>
    </Page>
  );
}
