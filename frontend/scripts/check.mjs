// 내보내기 전에 빠진 것이 없는지 확인한다. 하나라도 빠지면 빌드를 멈춰서, 지금 배포된 화면이 그대로 남게 한다
// node scripts/check.mjs readme : README만 (검사 단계, dist가 없어도 됨)
// node scripts/check.mjs        : README와 만들어진 HTML 모두 (빌드 마지막)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FRONT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = join(FRONT, "..");
const failed = [];
const check = (name, missing) => {
  console.log(`${missing.length ? "빠짐" : "확인"}  ${name}${missing.length ? `: ${missing.join(", ")}` : ""}`);
  if (missing.length) failed.push(name);
};
const without = (text, words) => words.filter((w) => !text.includes(w));

// 처음 온 사람이 앞부분만 읽어도 알 수 있어야 하는 것
const README_FRONT = 4500;
const README_MAX = 7500;

function checkReadme() {
  const file = join(REPO, "README.md");
  // 프론트엔드 폴더만 받아 빌드하는 곳에서는 건너뛴다
  if (!existsSync(file)) return console.log("건너뜀  README가 없는 곳이에요");
  const text = readFileSync(file, "utf8");
  const front = text.slice(0, README_FRONT);
  check(`README 길이 ${README_MAX}자 이하 (지금 ${text.length}자)`, text.length > README_MAX ? ["긴 내용은 docs로 옮기기"] : []);
  check("README 앞부분: 무엇인지", without(front, ["다음 음료를 골라", "누가 쓰나요"]));
  check("README 앞부분: 실행 방법", without(front, ["실행 방법", "pip install", "docker compose up", "uvicorn app.main:app", "npm ci", "npm run dev"]));
  check(
    "README 앞부분: GenRank.com API 경로",
    without(front, ["/api/v2/categories/places-cafes/matrix", "/api/v2/categories/places-cafes/questions", "/api/v2/questions/results"]),
  );
  check("README 앞부분: 느린 응답, 빈 결과, API 오류", without(front, ["4초", "비었", "API 오류", "다시 시도", "/states"]));
  check("README: 고르면 달라지는 결과", without(text, ["달라지는 추천", "suggest.ts", "read.ts", "주문 화면 열기"]));
  check("README: 휴대폰과 디자인", without(text, ["390×844", "명암비", "design.css", "<!-- first -->"]));

  check("README: 화면을 잰 결과", without(text, ["measure.mjs", "docs/measured.md", "| 휴대폰 390×844 | 0px |", "| 작은 휴대폰 320×568 | 0px |"]));

  // 코드가 바뀌었는데 문서가 예전 내용으로 남아 있지 않은지
  const genrank = join(REPO, "backend/app/brands/genrank.py");
  if (existsSync(genrank)) {
    const paths = [...readFileSync(genrank, "utf8").matchAll(/fetch\(f?"([^"]+)"/g)].map((m) => m[1].replace("{category}", "places-cafes"));
    for (const name of ["README.md", "backend/README.md", "frontend/README.md"]) {
      check(`${name}: 코드가 부르는 GenRank.com API 경로 ${paths.length}개`, without(readFileSync(join(REPO, name), "utf8"), paths));
    }
  }
  // README에 적은 안내가 실제 화면의 글과 같은지
  const src = join(FRONT, "src");
  const code = readdirSync(src, { recursive: true }).filter((f) => String(f).endsWith(".tsx")).map((f) => readFileSync(join(src, String(f)), "utf8")).join("");
  const table = text.split("| 화면에 나오는 글 |")[1]?.split("\n\n")[0] ?? "";
  const said = table.split("\n").slice(2).map((row) => row.split("|")[2]?.split(".")[0].trim()).filter(Boolean);
  check(`README의 상태 안내 ${said.length}가지가 화면의 글과 같음`, said.length ? without(code, said) : ["안내 표"]);

  const drinks = join(REPO, "backend/app/catalog/drinks.json");
  if (existsSync(drinks)) {
    const count = JSON.parse(readFileSync(drinks, "utf8")).length;
    check(`README: 음료 수 ${count}개`, without(text, [`음료 ${count}개`]));
  }

  const links = [...text.matchAll(/(?:\]\(|src=")(?!https?:|#|mailto:)([^)"]+)/g)].map((m) => m[1]);
  check(`README가 가리키는 파일 ${links.length}개`, links.filter((l) => !existsSync(join(REPO, l))));
}

function checkPages() {
  const dist = join(FRONT, "dist");
  const page = (name) => readFileSync(join(dist, name), "utf8");
  const urls = [...page("sitemap.xml").matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1]);
  const pages = urls.map((u) => ({ u, html: page(u === "/" || !u ? "index.html" : `${u.slice(1)}.html`) }));
  const bad = (test) => pages.filter((p) => !test(p.html)).map((p) => p.u);
  const repeated = (pattern) => {
    const seen = new Map(pages.map((p) => [p.html.match(pattern)?.[1], p.u]));
    return seen.size === pages.length ? [] : ["같은 값을 쓰는 페이지가 있음"];
  };

  check(`페이지 ${pages.length}개: 내용이 든 첫 HTML`, bad((h) => /<h1[ >]/.test(h) && !h.includes('<div id="root"></div>')));
  check("페이지: 검색 차단 표시 없음", [...bad((h) => !/noindex/i.test(h)), ...(/Disallow: \//.test(page("robots.txt")) ? ["robots.txt"] : [])]);
  check("페이지: 공유 그림", bad((h) => existsSync(join(dist, h.match(/og:image" content="https?:\/\/[^/"]+([^"]+)/)?.[1] ?? "없음"))));
  check("페이지: 저마다 다른 제목", repeated(/<title>([^<]+)/));
  check("페이지: 저마다 다른 설명", repeated(/name="description" content="([^"]+)/));
  check("페이지: 첫 HTML에 든 글꼴, 색, 휴대폰 배치", bad((h) => without(h, ["<style>", "--honey", "font-family", "@media (min-width: 768px)"]).length === 0));

  // 처음 온 사람이 설명을 읽거나 버튼을 누르지 않아도 결과와 할 일이 보여야 한다
  check("첫 화면: 한 줄 설명, 채워진 예시 컵, 추천, 할 일", without(page("index.html").replaceAll("<!-- -->", ""), ["다음 카페 음료를 골라 드려요", "한 잔을 마셨다면", "다음 한 잔", "다음 음료 추천", "안에서 골랐어요", "주문 화면 열기", "map.kakao.com"]));

  check("첫 화면: AI와 내 컵 비교, 찾은 사실, 다시 올 이유, 자료 상태", without(page("index.html").replaceAll("<!-- -->", ""), ["AI가 빠뜨린 카페인", "AI 말대로", "내 컵대로", "넘쳐요", "자료에서 찾은 사실", "내일은 새 컵이 나와요", "4초 넘게 늦거나, 결과가 비었거나, API 오류"]));

  // 처음 온 사람에게 무겁지 않게, 첫 화면의 글을 이보다 늘리지 않는다. 매주 길이가 바뀌는 표는 세지 않는다
  const body = page("index.html").match(/<main[\s\S]*<\/main>/)[0].replace(/<table[\s\S]*?<\/table>/g, "").replaceAll("<!-- -->", "").replace(/<[^>]+>/g, "\n");
  const size = body.replace(/\s/g, "").length;
  const sentences = body.match(/[^.!?\n]*[요다][.!?]/g)?.length ?? 0;
  check(`첫 화면: 글 1,500자, 문장 15개 이하 (지금 ${size}자, ${sentences}개)`, size > 1500 || sentences > 15 ? ["설명을 줄이거나 다른 페이지로 옮기기"] : []);

  // 답변은 매주 바뀌어서, 이 사실이 없어졌다고 배포를 막지는 않고 알려 주기만 한다
  if (!page("index.html").includes("커피를 물은 AI 답변")) console.log("참고  첫 화면: 커피와 에너지 음료 비교가 없어요. 서버의 /catalog에 compare가 있는지 보세요");

  if (!pages.some((p) => p.u.startsWith("/answers/"))) console.log("참고  질문마다 여는 페이지가 없어요. 서버의 /answers가 답하는지 보세요");

  const data = pages.filter((p) => /^\/$|^$|^\/(brands|after|picks|answers)/.test(p.u));
  check("자료가 있는 페이지: GenRank.com 링크", data.filter((p) => !/href="https:\/\/www\.genrank\.com\/ko-kr\/[ceq]\//.test(p.html)).map((p) => p.u));
  check("자료가 있는 페이지: 측정 주", data.filter((p) => !/20\d\d\.\d\d\.\d\d(~20\d\d\.\d\d\.\d\d)? 주/.test(p.html.replaceAll("<!-- -->", ""))).map((p) => p.u));
  check(
    "안내 화면: 느린 응답, 빈 결과, API 오류",
    without(page("states.html"), ["조금 오래 걸리고 있어요", "새 자료를 받지 못했어요", "서버에 연결하지 못했어요", "보여 드릴 카페와 음료가 없어요", "드는 음료가 없어요", "다시 시도"]),
  );

  const code = readdirSync(join(dist, "assets")).filter((f) => f.endsWith(".js")).map((f) => readFileSync(join(dist, "assets", f), "utf8")).join("");
  check("브라우저 코드에 비밀 키 이름 없음", ["GENRANK_API_KEY", "KAKAO_ADMIN_KEY", "JWT_SECRET", "HEALTH_KEY"].filter((k) => code.includes(k)));
}

checkReadme();
if (process.argv[2] !== "readme") checkPages();
if (failed.length) {
  console.error(`\n빠진 것이 ${failed.length}개 있어요. 위에서 '빠짐'으로 나온 곳을 고쳐 주세요.`);
  process.exit(1);
}
console.log("\n빠진 것이 없어요.");
