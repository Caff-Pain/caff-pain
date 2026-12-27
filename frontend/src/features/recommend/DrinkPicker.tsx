import { useState } from "react";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button, ButtonLink } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import type { Brand, Drink } from "../catalog/types";

// 아까 마신 음료 고르기
export function DrinkPicker({
  brands,
  drinks,
  recent,
  onPick,
}: {
  brands: Brand[];
  drinks: Drink[];
  recent: Drink[];
  onPick: (drink: Drink) => void;
}) {
  const [query, setQuery] = useState("");
  const brandName = (id: string) => brands.find((b) => b.id === id)?.name ?? "";
  const words = query.trim().split(/\s+/).filter(Boolean);
  const found = drinks.filter((d) => words.every((w) => `${brandName(d.brandId)} ${d.name}`.includes(w)));

  return (
    <div>
      <label htmlFor="drink-search" className="text-xl font-bold">
        아까 뭐 마셨어요?
      </label>
      <input
        id="drink-search"
        type="search"
        value={query}
        placeholder="음료나 브랜드 이름"
        onChange={(e) => setQuery(e.target.value)}
        className="mt-3 min-h-12 w-full rounded border border-[#c9b5ab] px-4 outline-none placeholder:text-mocha focus:border-espresso"
      />
      {recent.length > 0 && !words.length && (
        <div className="mt-4">
          <p className="mb-2 font-bold">최근에 마신 음료</p>
          <ul className="flex flex-wrap gap-2">
            {recent.map((d) => (
              <li key={d.id}>
                <Button variant="outline" className="min-h-11! px-3! text-left!" onClick={() => onPick(d)}>
                  {brandName(d.brandId)} {d.name}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className="mt-2 max-h-72 overflow-y-auto">
        {found.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => {
                onPick(d);
                setQuery("");
              }}
              className="flex min-h-14 w-full items-center justify-between gap-3 border-b border-line px-1 py-2 text-left hover:bg-butter"
            >
              <DrinkIcon name={d.name} temp={d.temp} className="h-10 w-9 shrink-0" />
              <span className="flex-1">
                <span className="block font-bold">{d.name}</span>
                <span className="text-mocha">
                  {brandName(d.brandId)}, {d.sizeMl} mL
                </span>
              </span>
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-tangerine text-xl leading-none font-bold">
                +
              </span>
              <span className="sr-only">마신 음료에 추가</span>
            </button>
          </li>
        ))}
      </ul>
      {found.length === 0 && (
        <div className="mt-3">
          <EmptyState
            title={`‘${query.trim()}’에 맞는 음료가 없어요`}
            actions={
              <>
                <Button onClick={() => setQuery("")}>전체 음료 보기</Button>
                <ButtonLink to="/contact" variant="outline">
                  없는 음료 알려 주기
                </ButtonLink>
              </>
            }
          >
            지금은 {brands.length}개 카페의 음료 {drinks.length}개를 찾을 수 있어요.
          </EmptyState>
        </div>
      )}
    </div>
  );
}
