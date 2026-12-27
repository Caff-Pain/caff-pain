import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { loadCatalog } from "../../api/catalog";
import { errorText } from "../../api/client";
import { Button } from "../../components/ui/Button";
import type { Catalog } from "./types";

const SLOW_MS = 4000;

interface CatalogState {
  catalog: Catalog | null;
  error: string | null;
  slow: boolean;
  retry: () => void;
}

const CatalogContext = createContext<CatalogState | null>(null);

// initial을 먼저 보여 주고, 최신 자료를 받으면 바꾼다
export function CatalogProvider({ initial, children }: { initial: Catalog | null; children: ReactNode }) {
  const [catalog, setCatalog] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);

  const load = useCallback(() => {
    setError(null);
    setSlow(false);
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    loadCatalog()
      .then(setCatalog, (e: unknown) => setError(errorText(e)))
      .finally(() => {
        clearTimeout(timer);
        setSlow(false);
      });
  }, []);
  useEffect(load, [load]);

  return <CatalogContext.Provider value={{ catalog, error, slow, retry: load }}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  const state = useContext(CatalogContext);
  if (!state) throw new Error("useCatalog는 CatalogProvider 안에서만 쓸 수 있습니다");
  return state;
}

// 자료가 오면 화면을 그리고, 그 전에는 상태를 알려 준다
export function WithCatalog({ children }: { children: (catalog: Catalog) => ReactNode }) {
  const { catalog, error, slow, retry } = useCatalog();
  if (catalog?.brands.length && catalog.drinks.length) return children(catalog);
  if (catalog) {
    return (
      <div role="status" className="py-10">
        <p className="font-bold">지금은 보여 드릴 카페와 음료가 없어요.</p>
        <p className="mt-1 text-mocha">GenRank.com에서 새 측정이 나오는 중일 수 있어요. 잠시 뒤 다시 확인해 주세요.</p>
        <Button className="mt-4" onClick={retry}>
          다시 확인
        </Button>
      </div>
    );
  }
  return (
    <div role="status" className="py-10">
      {error ? (
        <>
          <p className="font-bold">{error}</p>
          <Button className="mt-4" onClick={retry}>
            다시 시도
          </Button>
        </>
      ) : (
        <p className="text-mocha">
          {slow ? "조금 오래 걸리고 있어요. 잠시만 기다려 주세요." : "AI가 추천한 카페를 불러오고 있어요."}
        </p>
      )}
    </div>
  );
}
