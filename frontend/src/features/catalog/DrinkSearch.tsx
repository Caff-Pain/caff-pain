import { useState } from "react";
import { Button, ButtonLink } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { DrinkList } from "./DrinkList";
import type { Catalog } from "./types";

// 모든 카페에서 음료 이름으로 찾기
export function DrinkSearch({ catalog }: { catalog: Catalog }) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = (id: string, name: string) => `${catalog.brands.find((b) => b.id === id)?.name} ${name}`.toLowerCase();
  const found = words.length ? catalog.drinks.filter((d) => words.every((w) => text(d.brandId, d.name).includes(w))) : [];

  return (
    <div className="mb-10">
      <label htmlFor="all-drinks" className="font-bold">
        음료 찾기
      </label>
      <input
        id="all-drinks"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="예: 디카페인, 투썸 라떼"
        className="mt-2 block min-h-12 w-full max-w-xl rounded border border-mocha bg-white px-4"
      />
      {words.length > 0 && (
        <div className="mt-6">
          {found.length ? (
            <DrinkList drinks={found} catalog={catalog} showBrand />
          ) : (
            <EmptyState
              title={`‘${query.trim()}’에 맞는 음료가 없어요`}
              actions={
                <>
                  <Button onClick={() => setQuery("")}>카페별로 보기</Button>
                  <ButtonLink to="/contact" variant="outline">
                    없는 음료 알려 주기
                  </ButtonLink>
                </>
              }
            >
              지금은 {catalog.brands.length}개 카페의 음료 {catalog.drinks.length}개를 찾을 수 있어요.
            </EmptyState>
          )}
        </div>
      )}
    </div>
  );
}
