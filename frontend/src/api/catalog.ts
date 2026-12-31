// GenRank의 AI 추천 브랜드와 음료 자료
import { aiName } from "../features/answers/aiNames";
import type { Ai, AnswerCheck, AnswerSet, Brand, Catalog, Drink } from "../features/catalog/types";
import { request } from "./client";

interface CatalogDto {
  from_week: string;
  to_week: string;
  ai_total: number;
  ais: Ai[];
  brands: { id: string; name: string; ai_mentions: number; mentions: Record<string, number>; url: string | null }[];
  drinks: {
    id: string;
    brand_id: string;
    name: string;
    temp: Drink["temp"];
    size_ml: number;
    sugar_g: number | null;
    caffeine_mg: number | null;
    allergens: Drink["allergens"];
    may_contain: Drink["mayContain"];
    checked_at: string;
    url: string;
  }[];
  answers: {
    week: string;
    questions: { text: string; url: string }[];
    ais: (Ai & { answers: number; caffeine: number; caffeine_amount: number; sugar: number; allergy: number })[];
    compare?: AnswerCheck["compare"];
    sample?: AnswerSet | null;
  } | null;
}

// AI 이름을 바꾸고, AI를 늘 같은 순서로 놓는다
const setOf = (set: AnswerSet, order: string[]): AnswerSet => ({
  ...set,
  answers: set.answers.map((a) => ({ ...a, name: aiName(a) })).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)),
});

// 카페를 물은 질문마다 AI가 낸 답변 원문
export async function loadAnswerSets(order: string[]): Promise<AnswerSet[]> {
  return (await request<AnswerSet[]>("GET", "/answers")).map((set) => setOf(set, order));
}

export async function loadCatalog(): Promise<Catalog> {
  const dto = await request<CatalogDto>("GET", "/catalog");
  const brands: Brand[] = dto.brands
    .map((b) => ({ id: b.id, name: b.name, aiMentions: b.ai_mentions, mentions: b.mentions, answers: Object.values(b.mentions).reduce((n, m) => n + m, 0), url: b.url }))
    .sort((a, b) => b.answers - a.answers);
  // 두 표에서 AI의 순서를 같게 한다
  const order = dto.ais.map((ai) => ai.id);
  return {
    fromWeek: dto.from_week,
    toWeek: dto.to_week,
    aiTotal: dto.ai_total,
    ais: dto.ais.map((ai) => ({ id: ai.id, name: aiName(ai) })),
    brands,
    drinks: dto.drinks.map((d) => ({
      id: d.id,
      brandId: d.brand_id,
      name: d.name,
      temp: d.temp,
      sizeMl: d.size_ml,
      sugarG: d.sugar_g,
      caffeineMg: d.caffeine_mg,
      allergens: d.allergens,
      mayContain: d.may_contain,
      checkedAt: d.checked_at,
      url: d.url,
    })),
    answers: dto.answers && {
      ...dto.answers,
      sample: dto.answers.sample && setOf(dto.answers.sample, order),
      ais: dto.answers.ais
        .map(({ caffeine_amount, ...ai }) => ({ ...ai, name: aiName(ai), caffeineAmount: caffeine_amount }))
        .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)),
    },
  };
}
