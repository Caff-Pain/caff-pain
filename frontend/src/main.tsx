import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";
import type { AnswerSet, Catalog } from "./features/catalog/types";
import "./index.css";
import "./design.css";

const root = document.getElementById("root")!;
// 미리 만든 HTML에 함께 넣어 둔 음료 자료
const saved = document.getElementById("catalog")?.textContent;
// 질문 페이지에만 있는 답변 원문
const answers = document.getElementById("answers")?.textContent;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App catalog={saved ? (JSON.parse(saved) as Catalog) : null} answers={answers ? (JSON.parse(answers) as AnswerSet) : null} />
    </BrowserRouter>
  </StrictMode>
);

// 이 주소로 만든 HTML일 때만 이어서 쓰고, 아니면 새로 그린다
const path = window.location.pathname.replace(/(.)\/$/, "$1");
if (root.dataset.path === path) hydrateRoot(root, app);
else createRoot(root).render(app);
