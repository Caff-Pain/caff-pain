import type { Brand, Catalog, Drink } from "../catalog/types";
import { kindOf } from "../home/suggest";

// AI가 쓴 글에서 카페와 음료 이름을 찾아, 빠진 카페인을 적을 자리를 정한다. 모두 브라우저 안에서 한다
export interface Mark {
  // 글에 적힌 말
  said: string;
  brand: Brand;
  drink: Drink;
  // 음료 이름을 말했으면 drink, 카페 이름만 말해서 아이스 아메리카노를 적으면 cafe
  kind: "drink" | "cafe";
}

export type Line = (string | Mark)[];

const NAMES: Record<string, string> = {
  compose: "컴포즈(?:커피)?",
  twosome: "투썸(?:플레이스)?",
  mega: "메가\\s?(?:MGC|엠지씨)?\\s?커피|메가(?![가-힣A-Za-z])",
  paik: "빽다방",
  starbucks: "스타벅스",
};
// 우리 자료에 없는 카페. 이 이름 뒤에 나온 음료는 앞에서 말한 카페의 것이 아니다
const OTHERS =
  "스타벅스\\s?리저브|더벤티|이디야|맥도날드|맥카페|우지커피|할리스|폴\\s?바셋|파스쿠찌|커피빈|탐앤탐스|엔제리너스|하삼동|더리터|매머드|텐퍼센트|블루보틀|공차|파리바게[뜨트]|뚜레쥬르|던킨|감성커피|바나프레소|만랩커피|아티제|빈스빈스|테라로사|노티드|블랙업|커피베이|에이바우트";
// 집에서 타 마시는 제품을 말한 줄은 카페 음료가 아니다
const AT_HOME = /캡슐|스틱|원두\s?(?:\d|봉)|컵커피|드립백|티백|분말|편의점|\d+\s?개입/;
// 이름은 비슷해도 다른 음료
const NOT_BEFORE = /(?:[가-힣]|(?:디카페인|리저브|빽사이즈|대용량|저당|제로|오트|두유|돌체|바닐라|시나몬|말차|녹차|헤이즐넛|연유|흑당|고구마|초코|딸기|큐브|토피넛|콜드브루|크림)\s)$/;
const NOT_AFTER = /^(?:류|용|위주|파|\s?라떼|\s?프라페)/;

const HEADING = /^(?:#{1,6}\s|\*\*[^*]+\*\*:?$|\d+\.\s+\*\*)/;

const loose = (name: string) => [...name].join("\\s?");

// 굵은 글씨 표시, 링크 주소, 각주 번호를 뺀 글
const plain = (line: string) =>
  line
    .trim()
    .replace(/\(\[[^\]]*\]\([^)]*\)\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[\d+(?:,\s*\d+)*\]/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/^#{1,6}\s+|^[*\-•]\s+/, "")
    .replace(/^\||\|$/g, "")
    .replace(/\s*\|\s*/g, ", ")
    .replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, "")
    .trim();

export function readAnswer(text: string, { brands, drinks }: Catalog): Line[] {
  const kinds = [...new Set(drinks.map((d) => kindOf(d.name)))].sort((a, b) => b.length - a.length);
  const token = new RegExp(
    `(?<other>${OTHERS})|(?<brand>(?<![가-힣])(?:${Object.values(NAMES).join("|")}))|(?<drink>(?:아이스\\s?(?!티)|따뜻한\\s?)?(?:카페\\s?(?=아메))?(?:${kinds.map(loose).join("|")}|라떼))`,
    "gi",
  );
  const brandOf = (word: string) => brands.find((b) => NAMES[b.id] && new RegExp(`^(?:${NAMES[b.id]})$`, "i").test(word));
  const drinkOf = (word: string, brand: Brand) => {
    const kind = kindOf(word.replace(/\s/g, "").replace(/^따뜻한/, "")).replace(/^라떼$/, "카페라떼");
    const mine = drinks.filter((d) => d.brandId === brand.id && d.caffeineMg !== null);
    const same = mine.filter((d) => kindOf(d.name) === kind);
    // "아이스티"라고만 하면 그 카페의 복숭아 아이스티
    const found = same.length || kind !== "아이스티" ? same : mine.filter((d) => /^(?:복숭아|피치)\s?아이스티$/.test(d.name));
    const temp = /^아이스(?!\s?티)/.test(word) ? "ice" : "hot";
    return found.find((d) => d.temp === temp) ?? found[0];
  };

  // 1. 줄마다 카페와 음료를 짝짓는다. 제목에 나온 카페는 다음 제목까지 이어진다
  let section: Brand | undefined;
  const seen = new Set<string>();
  // 음료를 말했지만 우리 자료에 없는 카페. "스타벅스 디카페인 아메리카노"에 보통 아메리카노를 적지 않는다
  const other = new Set<string>();
  const rows = text.split(/\n/).flatMap((raw) => {
    const line = plain(raw);
    if (!line || /^[\s:,-]*$/.test(line)) return [];
    const heading = HEADING.test(raw.trim());
    if (heading) section = undefined;
    const home = AT_HOME.test(line);
    const words = [...line.matchAll(token)];
    const named = words.flatMap((m) => (m.groups!.brand ? (brandOf(m[0]) ?? []) : []));
    // "라떼를 원하면 컴포즈커피"처럼 카페가 뒤에 하나만 나오는 줄
    const only = new Set(named.map((b) => b.id)).size === 1 && !words.some((m) => m.groups!.other) ? named[0] : undefined;
    let brand = section ?? only;
    const cafes: { at: number; said: string; brand: Brand }[] = [];
    const marks: { at: number; mark: Mark }[] = [];
    for (const m of words) {
      if (m.groups!.other) brand = undefined;
      else if (m.groups!.brand) {
        brand = brandOf(m[0]);
        if (brand && !home) cafes.push({ at: m.index, said: m[0], brand });
      } else if (brand && !home) {
        if (NOT_AFTER.test(line.slice(m.index + m[0].length))) continue;
        if (NOT_BEFORE.test(line.slice(0, m.index))) {
          other.add(brand.id);
          continue;
        }
        const drink = drinkOf(m[0], brand);
        if (!drink) other.add(brand.id);
        else if (!seen.has(drink.id)) {
          seen.add(drink.id);
          marks.push({ at: m.index, mark: { said: m[0], brand, drink, kind: "drink" } });
        }
      }
    }
    if (heading) section = named[0];
    return [{ line, marks, cafes }];
  });

  // 2. 음료를 하나도 말하지 않은 카페에는 아이스 아메리카노를 적는다
  const told = new Set([...other, ...rows.flatMap((r) => r.marks.map((m) => m.mark.brand.id))]);
  for (const { marks, cafes } of rows) {
    for (const { at, said, brand } of cafes) {
      const drink = drinks.find((d) => d.brandId === brand.id && d.temp === "ice" && kindOf(d.name) === "아메리카노");
      if (told.has(brand.id) || !drink) continue;
      told.add(brand.id);
      marks.push({ at, mark: { said, brand, drink, kind: "cafe" } });
    }
  }

  return rows.map(({ line, marks }) => {
    const parts: Line = [];
    let at = 0;
    for (const { at: start, mark } of marks.sort((a, b) => a.at - b.at)) {
      parts.push(line.slice(at, start), mark);
      at = start + mark.said.length;
    }
    return [...parts, line.slice(at)].filter((p) => p !== "");
  });
}

// 카페인이나 카페 이야기가 나온 문장만 남긴다. 앞뒤를 잘랐으면 줄임표를 붙인다
export function excerpt(line: Line): Line {
  const cut = [...line];
  const first = cut[0];
  if (typeof first === "string" && cut.length > 1) {
    const from = first.search(/(?<=[.!?]\s)[^.!?]*$/);
    if (from > 0) cut[0] = `… ${first.slice(from)}`;
  }
  const last = cut.at(-1);
  if (typeof last === "string" && cut.length > 1) {
    const end = last.search(/[.!?](?:\s|$)/);
    if (end >= 0 && end + 1 < last.trimEnd().length) cut[cut.length - 1] = `${last.slice(0, end + 1)} …`;
  }
  return cut;
}

// 글에 카페인 양이 이미 적혀 있는 횟수
export const saidAmounts = (text: string) => (text.match(/카페인[^,타\n]{0,12}?\d[\d.,]*\s?(?:mg|㎎)|\d[\d.,]*\s?(?:mg|㎎)[^,\n]{0,4}카페인/gi) ?? []).length;

export const isMark = (part: string | Mark): part is Mark => typeof part !== "string";
export const marksOf = (lines: Line[]) => lines.flat().filter(isMark);

// 아이스 아메리카노의 카페인이 다섯 카페 가운데 몇 번째로 많은지
export function rankOf(mark: Mark, drinks: Drink[]) {
  const cups = drinks.filter((d) => d.temp === "ice" && kindOf(d.name) === "아메리카노" && d.caffeineMg !== null);
  return { rank: 1 + cups.filter((d) => d.caffeineMg! > mark.drink.caffeineMg!).length, total: cups.length };
}
