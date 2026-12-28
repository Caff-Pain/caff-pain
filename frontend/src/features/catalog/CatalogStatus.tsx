import { useLocation } from "react-router";
import { Button } from "../../components/ui/Button";
import { useCatalog } from "./CatalogContext";
import { weeks } from "./format";

// 음료 자료를 쓰는 화면
const USES_DATA = /^\/($|app$|app\/next|app\/week|after|answers|brands|picks)/;

// 저장해 둔 자료를 보여 주는 동안, 새 자료를 받지 못했거나 늦어지면 알려 준다
export function CatalogStatus() {
  const { catalog, error, slow, retry } = useCatalog();
  const { pathname } = useLocation();
  if (!catalog || (!error && !slow) || !USES_DATA.test(pathname)) return null;
  return (
    <div role="status" className="bg-apricot">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 sm:px-8">
        <p>
          <strong>{error ? "새 자료를 받지 못했어요." : "새 자료를 받는 데 오래 걸리고 있어요."}</strong> 저장해 둔 {weeks(catalog)} 주
          측정 자료를 보여 드려요.
        </p>
        {error && (
          <Button variant="outline" className="min-h-11!" onClick={retry}>
            다시 시도
          </Button>
        )}
      </div>
    </div>
  );
}
