import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { loadCatalog } from "../../api/catalog";
import { errorText } from "../../api/client";
import { Loading, LoadError, NoData } from "./DataStates";
import type { Catalog } from "./types";

const SLOW_MS = 4000;

interface CatalogState {
  catalog: Catalog | null;
  error: string | null;
  slow: boolean;
  // 화면을 연 뒤에 새 자료를 받았는지
  fresh: boolean;
  retry: () => void;
}

const CatalogContext = createContext<CatalogState | null>(null);

// initial을 먼저 보여 주고, 최신 자료를 받으면 바꾼다
export function CatalogProvider({ initial, children }: { initial: Catalog | null; children: ReactNode }) {
  const [catalog, setCatalog] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const [fresh, setFresh] = useState(false);

  const load = useCallback(() => {
    setError(null);
    setSlow(false);
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    loadCatalog()
      .then(
        (next) => {
          setCatalog(next);
          setFresh(true);
        },
        (e: unknown) => setError(errorText(e)),
      )
      .finally(() => {
        clearTimeout(timer);
        setSlow(false);
      });
  }, []);
  useEffect(load, [load]);

  return <CatalogContext.Provider value={{ catalog, error, slow, fresh, retry: load }}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  const state = useContext(CatalogContext);
  if (!state) throw new Error("useCatalog는 CatalogProvider 안에서만 쓸 수 있습니다");
  return state;
}

// 자료가 오면 화면을 그리고, 그 전에는 상태를 알려 준다
export function WithCatalog({ children }: { children: (catalog: Catalog) => ReactNode }) {
  const { catalog, error, slow, retry } = useCatalog();
  // 요청은 됐지만 GenRank.com 결과가 빈 때
  const empty = catalog !== null && (catalog.brands.length === 0 || catalog.drinks.length === 0);
  if (catalog && !empty) return children(catalog);
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      {empty ? <NoData onRetry={retry} /> : error ? <LoadError message={error} onRetry={retry} /> : <Loading slow={slow} />}
    </div>
  );
}
