// 만들어진 화면을 진짜 크롬으로 열어 크기, 넘침, 글자 대비를 잰다. 기준에 못 미치면 실패한다
// npm run build 뒤에 npm run measure. 잰 값은 docs/measured.md와 README의 표에 적는다
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FRONT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(FRONT, "dist");
const DOCS = join(FRONT, "../docs");

const SCREENS = [
  [320, 568, "작은 휴대폰"],
  [390, 844, "휴대폰"],
  [430, 932, "큰 휴대폰"],
  [768, 1024, "태블릿"],
  [1280, 800, "컴퓨터"],
];
// 질문 페이지는 매주 달라질 수 있어 사이트맵에서 하나를 고른다
const question = /<loc>https?:\/\/[^/]+(\/answers\/[^<]+)</.exec(readFileSync(join(FRONT, "dist/sitemap.xml"), "utf8"))?.[1];
const PAGES = [["/", "첫 화면"], ["/log", "기록"], ["/answers", "AI 분석"], ["/brands", "카페별 음료"], ["/after", "지운 메뉴"], ["/states", "자료 안내"], ["/pen", "내 답변에 적기"], ...(question ? [[question, "질문별 답변"]] : [])];
const MIN_BUTTON = 44;
const MIN_CONTRAST = 4.5;
const MIN_TEXT = 12;

const CHROME = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((p) => p && existsSync(p));

// 화면 안에서 실행한다. 눈에 보이는 글자와 버튼만 잰다
function measure() {
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !el.closest(".sr-only, [inert]");
  };
  const rgb = (c) => {
    const ctx = (window.ctx ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true }));
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  };
  const light = ([r, g, b]) => {
    const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * x + 0.7152 * y + 0.0722 * z;
  };
  const under = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = rgb(getComputedStyle(e).backgroundColor);
      if (c[3] === 255) return c;
    }
    return [255, 255, 255];
  };
  const name = (el) => (el.getAttribute("aria-label") || el.textContent || el.getAttribute("placeholder") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 24);

  const buttons = [...document.querySelectorAll("button, input:not([type=hidden]), select, [role=tab]")]
    .filter((e) => shown(e) && !e.disabled)
    .map((e) => {
      const box = e.matches("input[type=radio], input[type=checkbox]") && e.closest("label") ? e.closest("label") : e;
      return { h: Math.round(box.getBoundingClientRect().height * 10) / 10, name: name(box) };
    });
  const texts = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (!n.data.trim() || !el || el.closest("svg, script, style, noscript, :disabled") || !shown(el)) continue;
    const style = getComputedStyle(el);
    const [a, b] = [light(rgb(style.color)), light(under(el))].sort((x, y) => y - x);
    texts.push({ size: parseFloat(style.fontSize), ratio: Math.floor(((a + 0.05) / (b + 0.05)) * 100) / 100, name: n.data.trim().slice(0, 24) });
  }
  const lowest = (list, key) => list.reduce((m, x) => (x[key] < m[key] ? x : m), list[0]);
  const cup = document.querySelector(".today-glass")?.getBoundingClientRect();
  return {
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    button: lowest(buttons, "h"),
    contrast: lowest(texts, "ratio"),
    text: lowest(texts, "size"),
    count: [buttons.length, texts.length],
    cup: cup && Math.round((cup.height / innerHeight) * 100),
    // 아래로 내리지 않고 보이는 것을 위에서부터. 화면을 볼 수 없는 사람도 배치를 알 수 있게 글로 적는다
    first: [
      ["header", "머리말"],
      [".home-cup .today-glass", "오늘의 컵"],
      [".home-cup .amounts", "마신 양"],
      [".starter h1", "한 줄 설명"],
      [".starter-drinks", "아까 마신 음료"],
      [".next-one b", "다음 한 잔"],
      [".next-one > div", "바로 할 일"],
      [".versus .pen", "AI가 빠뜨린 카페인"],
      [".versus-cups", "AI 말대로, 내 컵대로"],
      [".tabbar", "메뉴"],
    ].flatMap(([s, what]) => {
      const el = document.querySelector(s);
      const r = el?.getBoundingClientRect();
      if (!r || r.height < 2 || r.bottom > innerHeight + 1) return [];
      const big = [el, ...el.querySelectorAll("*")].filter((e) => !e.closest("svg") && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && shown(e)).sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0];
      const style = big && getComputedStyle(big);
      const hex = "#" + under(el).slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("");
      return [{ what, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), font: style ? `${parseFloat(style.fontSize)}px, 굵기 ${style.fontWeight}` : "", back: hex, text: el.innerText.replace(/\s+/g, " ").trim().slice(0, 60) }];
    }),
  };
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };

async function run() {
  if (!existsSync(join(DIST, "index.html"))) throw new Error("dist가 없어요. npm run build를 먼저 실행해 주세요.");
  if (!CHROME) throw new Error("크롬을 찾지 못했어요. CHROME_PATH에 크롬 위치를 적어 주세요.");

  const server = createServer((req, res) => {
    const path = new URL(req.url, "http://x").pathname;
    const file = [path === "/" ? "/index.html" : path, `${path}.html`].map((p) => join(DIST, p)).find((p) => p.startsWith(DIST) && existsSync(p) && extname(p));
    res.writeHead(file ? 200 : 404, { "Content-Type": TYPES[extname(file ?? "")] ?? "application/octet-stream" });
    res.end(file && readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}`;

  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${mkdtempSync(join(tmpdir(), "measure-"))}`, "--no-first-run", "--hide-scrollbars", ...(process.env.CI || process.getuid?.() === 0 ? ["--no-sandbox"] : []), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  try {
    const port = await new Promise((ok, no) => {
      let log = "";
      chrome.stderr.on("data", (d) => {
        log += d;
        const m = log.match(/ws:\/\/[^:]+:(\d+)/);
        if (m) ok(m[1]);
      });
      chrome.on("exit", () => no(new Error("크롬이 켜지지 않았어요.")));
      setTimeout(() => no(new Error("크롬이 20초 안에 켜지지 않았어요.")), 20000).unref();
    });
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((ok, no) => {
      ws.onopen = ok;
      ws.onerror = no;
    });
    let id = 0;
    const waiting = new Map();
    const events = new Map();
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) {
        const [ok, no] = waiting.get(m.id);
        waiting.delete(m.id);
        if (m.error) no(new Error(m.error.message));
        else ok(m.result);
      } else events.get(m.method)?.();
    };
    const send = (method, params = {}) =>
      new Promise((ok, no) => {
        waiting.set(++id, [ok, no]);
        ws.send(JSON.stringify({ id, method, params }));
      });
    await send("Page.enable");
    // 새 자료 요청은 붙잡아 두고, 빌드할 때 넣은 자료로 잰다
    await send("Fetch.enable", { patterns: [{ urlPattern: "*/catalog*" }] });

    const rows = [];
    for (const [width, height, screen] of SCREENS) {
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
      for (const [path, page] of PAGES) {
        const loaded = new Promise((ok) => events.set("Page.loadEventFired", ok));
        await send("Page.navigate", { url: base + path });
        await loaded;
        await new Promise((ok) => setTimeout(ok, 700));
        const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: `document.fonts.ready.then(${measure})`, awaitPromise: true, returnByValue: true });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? "재지 못했어요.");
        rows.push({ width, height, screen, path, page, ...result.value });
      }
    }
    ws.close();
    return rows;
  } finally {
    chrome.kill();
    server.close();
  }
}

const rows = await run();
const bad = rows.flatMap((r) => [
  ...(r.over > 0 ? [`${r.path} ${r.width}px: 가로로 ${r.over}px 넘침`] : []),
  ...(r.button && r.button.h < MIN_BUTTON ? [`${r.path} ${r.width}px: 버튼 높이 ${r.button.h}px (${r.button.name})`] : []),
  ...(r.contrast.ratio < MIN_CONTRAST ? [`${r.path} ${r.width}px: 글자 대비 ${r.contrast.ratio}:1 (${r.contrast.name})`] : []),
  ...(r.text.size < MIN_TEXT ? [`${r.path} ${r.width}px: 글자 크기 ${r.text.size}px (${r.text.name})`] : []),
]);
const min = (list, pick) => Math.min(...list.map(pick));
const lines = SCREENS.map(([width, height, screen]) => {
  const of = rows.filter((r) => r.width === width);
  const home = of.find((r) => r.path === "/");
  return { width, height, screen, over: Math.max(0, ...of.map((r) => r.over)), button: min(of.filter((r) => r.button), (r) => r.button.h), ratio: min(of, (r) => r.contrast.ratio), text: min(of, (r) => r.text.size), cup: home.cup, first: home.first };
});
console.table(lines.map(({ first, ...l }) => ({ ...l, first: first.map((f) => f.what).join(", ") })));
if (bad.length) {
  console.error(`\n기준에 못 미친 곳 ${bad.length}개\n${bad.join("\n")}`);
  process.exit(1);
}
const total = rows.reduce(([b, t], r) => [b + r.count[0], t + r.count[1]], [0, 0]);
const table = `| 화면 | 가로 넘침 | 가장 낮은 버튼 | 가장 낮은 글자 대비 | 가장 작은 글자 | 첫 화면에서 컵의 높이 |
| :--- | :--- | :--- | :--- | :--- | :--- |
${lines.map((l) => `| ${l.screen} ${l.width}×${l.height} | ${l.over}px | ${l.button}px | ${l.ratio}:1 | ${l.text}px | 화면의 ${l.cup}% |`).join("\n")}
| **기준** | 0px | ${MIN_BUTTON}px 이상 | ${MIN_CONTRAST}:1 이상 | ${MIN_TEXT}px 이상 | |`;
// 처음 보이는 화면을 위에서부터 글로 옮긴 표
const layout = ({ first }) => `| 위에서부터 | 화면에 있는 글 | 자리와 크기 | 가장 큰 글자 | 바탕 |
| :--- | :--- | :--- | :--- | :--- |
${first.map((f) => `| ${f.what} | ${f.what === "오늘의 컵" ? "카페인과 당류가 저마다 차오르는 컵 그림" : f.text || "로고"} | 위에서 ${f.y}px, ${f.w}×${f.h}px | ${f.font || "없음"} | \`${f.back}\` |`).join("\n")}`;
const phone = lines.find((l) => l.width === 390);
const pc = lines.find((l) => l.width === 1280);
writeFileSync(
  join(DOCS, "measured.md"),
  `[README로 돌아가기](../README.md)

# 화면을 잰 결과

사람이 적은 글이 아니라 [\`measure.mjs\`](../frontend/scripts/measure.mjs)가 화면을 크롬으로 열어 잰 값입니다. \`npm run build\` 뒤에 \`npm run measure\`를 실행하면 다시 재고, 기준에 못 미치면 실패합니다.

화면 크기 ${SCREENS.length}가지에서 페이지 ${PAGES.length}개(${PAGES.map(([p]) => `\`${p}\``).join(", ")})를 열어 버튼과 입력 칸 ${total[0]}번, 글 ${total[1]}번을 쟀습니다.

${table}

## 아래로 내리지 않고 보이는 것

휴대폰 390×844

${layout(phone)}

컴퓨터 1280×800. 왼쪽 칸은 컵, 오른쪽 칸은 다음 한 잔부터입니다.

${layout(pc)}

## 재는 방법

- **가로 넘침**: 페이지 너비에서 화면 너비를 뺀 값입니다.
- **버튼**: 버튼, 입력 칸, 고르는 칸의 높이입니다. 글 속의 링크는 넣지 않았습니다.
- **글자 대비**: 글자색과 바로 뒤 바탕색의 밝기 비율(WCAG 2.2)입니다. 그림 속 글자와 누를 수 없는 버튼은 넣지 않았습니다.
`,
);
const readme = join(FRONT, "../README.md");
const marked = /(<!-- measured -->\n)[\s\S]*?(\n<!-- \/measured -->)/;
const text = readFileSync(readme, "utf8");
if (!marked.test(text)) throw new Error("README에 잰 표를 넣을 자리가 없어요.");
const seen = /(<!-- first -->\n)[\s\S]*?(\n<!-- \/first -->)/;
if (!seen.test(text)) throw new Error("README에 처음 보이는 화면을 넣을 자리가 없어요.");
writeFileSync(readme, text.replace(marked, (_, a, b) => `${a}${table}${b}`).replace(seen, (_, a, b) => `${a}${layout(phone)}${b}`));
console.log("\n모두 기준을 넘었어요. docs/measured.md와 README의 표에 적었어요.");
