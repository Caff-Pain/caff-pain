import { useState } from "react";
import { Button, ButtonLink } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { EmptyState } from "../../components/ui/EmptyState";
import { basicRank } from "../home/suggest";
import { amount } from "./format";
import type { Catalog, Drink } from "./types";

const KINDS = [
  { id: "coffee", label: "커피", match: (n: string) => !/라떼|밀크티|오트/.test(n) && /아메리카노|콜드 ?브루|커피/.test(n) },
  { id: "latte", label: "라떼와 우유", match: (n: string) => /라떼|밀크티|오트/.test(n) },
  { id: "tea", label: "차와 아이스티", match: (n: string) => !/라떼|밀크티|오트|아메리카노|콜드 ?브루|커피/.test(n) },
];
const SORTS = [
  { id: "popular", label: "인기순 (AI 언급)" },
  { id: "caffeine", label: "카페인 적은 순" },
  { id: "sugar", label: "당류 적은 순" },
];

function Select({ label, value, options, onChange }: { label: string; value: string; options: { id: string; label: string }[]; onChange: (id: string) => void }) {
  return (
    <label className="block min-w-0">
      <span className="sr-only md:not-sr-only md:mb-1 md:block md:text-sm md:font-bold">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="min-h-11 w-full rounded border border-mocha bg-white px-2 md:min-h-12 md:px-3">
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// 브랜드, 종류, 순서로 좁혀 가며 음료 찾기
export function DrinkFinder({ catalog, title, initial = "", onPick }: { catalog: Catalog; title: string; initial?: string; onPick: (drink: Drink) => void }) {
  const { brands, drinks } = catalog;
  const [query, setQuery] = useState(initial);
  const [brandId, setBrand] = useState("");
  const [kindId, setKind] = useState("");
  const [sort, setSort] = useState("popular");

  const brandOf = (d: Drink) => brands.find((b) => b.id === d.brandId);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const kind = KINDS.find((k) => k.id === kindId);
  const less = (a: number | null, b: number | null) => (a ?? 1e9) - (b ?? 1e9);
  const found = drinks
    .filter(
      (d) =>
        (!brandId || d.brandId === brandId) &&
        (!kind || kind.match(d.name)) &&
        words.every((w) => `${brandOf(d)?.name} ${d.name}`.toLowerCase().includes(w)),
    )
    .sort((a, b) => {
      if (sort === "caffeine") return less(a.caffeineMg, b.caffeineMg);
      if (sort === "sugar") return less(a.sugarG, b.sugarG);
      return (brandOf(b)?.aiMentions ?? 0) - (brandOf(a)?.aiMentions ?? 0) || basicRank(a) - basicRank(b);
    });
  const reset = () => {
    setQuery("");
    setBrand("");
    setKind("");
  };

  return (
    <div className="finder">
      <div className="finder-filters">
        <h2 className="col-span-2 pr-10 text-xl font-extrabold md:pr-0">{title}</h2>
        <label className="col-span-2 block">
          <span className="sr-only">음료나 카페 이름</span>
          <input
            type="search"
            value={query}
            placeholder="음료나 카페 이름"
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-12 w-full rounded border border-mocha bg-white px-4 placeholder:text-mocha"
          />
        </label>
        <Select label="브랜드" value={brandId} onChange={setBrand} options={[{ id: "", label: "모든 브랜드" }, ...brands.map((b) => ({ id: b.id, label: b.name }))]} />
        <Select label="종류" value={kindId} onChange={setKind} options={[{ id: "", label: "모든 종류" }, ...KINDS]} />
        <div className="col-span-2 md:col-span-1">
          <Select label="순서" value={sort} onChange={setSort} options={SORTS} />
        </div>
      </div>
      <div className="finder-list">
        <p role="status" className="py-2 text-sm text-mocha">
          음료 {found.length}개
        </p>
        <ul>
          {found.map((d) => (
            <li key={d.id}>
              <button type="button" onClick={() => onPick(d)} className="finder-row">
                <DrinkIcon name={d.name} temp={d.temp} className="h-10 w-9 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-mocha">{brandOf(d)?.name}</span>
                  <span className="block font-bold">{d.name}</span>
                </span>
                <span className="shrink-0 text-right text-sm tabular-nums">
                  <span className="block">카페인 {amount(d.caffeineMg, "mg")}</span>
                  <span className="block">당류 {amount(d.sugarG, "g")}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {!found.length && (
          <EmptyState
            title="맞는 음료가 없어요"
            actions={
              <>
                <Button onClick={reset}>전체 음료 보기</Button>
                <ButtonLink to="/contact" variant="outline">
                  없는 음료 알려 주기
                </ButtonLink>
              </>
            }
          >
            지금은 {brands.length}개 카페의 음료 {drinks.length}개를 찾을 수 있어요.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
