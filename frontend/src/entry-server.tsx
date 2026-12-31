import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { App } from "./App";
import type { AnswerSet, Catalog } from "./features/catalog/types";

export { loadAnswerSets, loadCatalog } from "./api/catalog";
export { APP_PAGES, publicPages } from "./lib/seo";

// 빌드할 때 페이지 하나를 HTML로 그린다. scripts/prerender.mjs에서 쓴다
export function render(path: string, catalog: Catalog, answers: AnswerSet | null = null): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={path}>
        <App catalog={catalog} answers={answers} />
      </StaticRouter>
    </StrictMode>,
  );
}
