// vite build가 끝난 뒤 페이지마다 내용이 든 HTML, sitemap.xml, robots.txt를 만든다
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { APP_PAGES, loadAnswerSets, loadCatalog, publicPages, render } from "../dist-ssr/entry-server.js";

const DIST = "dist";
const TRIES = 6;
const WAIT_MS = 10_000;

try {
  process.loadEnvFile();
} catch {
  // .env가 없으면 환경 변수만 쓴다
}
const site = (
  process.env.VITE_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:5173")
).replace(/\/$/, "");

// 백엔드가 막 켜지는 중일 수 있어 몇 번 다시 시도한다
async function getCatalog() {
  for (let i = 1; ; i++) {
    try {
      return await loadCatalog();
    } catch (e) {
      if (i === TRIES) {
        throw new Error(`백엔드에서 음료 자료를 받지 못했어요. 백엔드가 켜져 있는지 확인해 주세요. (${e.message})`);
      }
      console.log(`음료 자료를 다시 요청해요. (${i}/${TRIES - 1})`);
      await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
    }
  }
}

const escape = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function head({ path, title, description, image }) {
  const url = site + path;
  return `<title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="ko_KR" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:image" content="${site + image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />`;
}

// 첫 화면의 배치와 글꼴, 색은 HTML에 바로 넣어서, 다른 파일을 받기 전에도 제 모양으로 보이게 한다
const design = await readFile(new URL("../src/design.css", import.meta.url), "utf8");
const template = (await readFile(join(DIST, "index.html"), "utf8")).replace(
  "<!-- /seo -->",
  (end) => `${end}\n    <style>\n${design}    </style>`,
);
const SEO = /<!-- seo -->[\s\S]*?<!-- \/seo -->/;
const ROOT = '<div id="root"></div>';
if (!SEO.test(template) || !template.includes(ROOT)) throw new Error("index.html의 모양이 바뀌었어요");

async function write(file, html) {
  const target = join(DIST, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
}
const fileOf = (path) => (path === "/" ? "index.html" : `${path.slice(1)}.html`);

let catalog = await getCatalog();
// 화면과 서버를 함께 배포하면 화면이 먼저 만들어질 수 있다. 새 서버가 답변을 줄 때까지 5분 기다리고, 그래도 없으면 답변 없이 만든다
for (let i = 0; process.env.VERCEL && !catalog.answers?.sample && i < 20; i++) {
  console.log("AI 답변이 올 때까지 기다려요.");
  await new Promise((resolve) => setTimeout(resolve, 15_000));
  catalog = await getCatalog();
}
// 빈 자료로 화면을 만들지 않는다. 여기서 멈추면 지금 배포된 화면이 그대로 남는다
if (!catalog.brands.length || !catalog.drinks.length) throw new Error("카페나 음료 자료가 비어 있어요");
const json = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");
const data = json(catalog);
// 질문마다 여는 페이지. 답변을 받지 못하면 다른 페이지만 만든다
const sets = await loadAnswerSets(catalog.ais.map((ai) => ai.id)).catch((e) => {
  console.log(`질문 페이지는 건너뛰어요. (${e.message})`);
  return [];
});
const full = (path, headHtml, answers) =>
  template
    .replace(SEO, () => headHtml)
    .replace(
      ROOT,
      () => `<div id="root" data-path="${path}">${render(path, catalog, answers)}</div>\n    <script type="application/json" id="catalog">${data}</script>${answers ? `<script type="application/json" id="answers">${json(answers)}</script>` : ""}`,
    );

const pages = publicPages(catalog, sets);
for (const page of pages) await write(fileOf(page.path), full(page.path, head(page), page.answers));
for (const page of APP_PAGES) {
  await write(fileOf(page.path), template.replace(SEO, () => `<title>${escape(page.title)}</title>`));
}
await write("404.html", full("/404", "<title>페이지를 찾을 수 없어요 | Caff-Pain</title>"));

const today = new Date().toISOString().slice(0, 10);
await write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${site + p.path}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`,
);
await write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`${site}에 올릴 페이지 ${pages.length}개를 만들었어요.`);
