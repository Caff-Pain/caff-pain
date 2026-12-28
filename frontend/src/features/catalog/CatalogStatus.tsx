import { useLocation } from "react-router";
import { useCatalog } from "./CatalogContext";
import { SavedNotice } from "./DataStates";
import { weeks } from "./format";

// 음료 자료를 쓰는 화면
const USES_DATA = /^\/($|app$|app\/next|app\/week|after|answers|brands|picks)/;

// 저장해 둔 자료를 보여 주는 동안, 새 자료를 받지 못했거나 늦어지면 알려 준다
export function CatalogStatus() {
  const { catalog, error, slow, retry } = useCatalog();
  const { pathname } = useLocation();
  if (!catalog || (!error && !slow) || !USES_DATA.test(pathname)) return null;
  return <SavedNotice failed={!!error} week={weeks(catalog)} onRetry={retry} />;
}
