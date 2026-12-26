import { Mentions } from "../catalog/GenRankLink";
import type { Brand, Catalog } from "../catalog/types";
import type { Result } from "./types";

interface Fit {
  brand: Brand;
  fits: number;
  total: number;
}

function summary(rows: Fit[]): string {
  const first = rows[0];
  const best = [...rows].sort((a, b) => b.fits - a.fits)[0];
  if (best.fits === 0) return "지금은 여섯 조건에 모두 맞는 음료가 없어요. 온도나 크기를 바꿔 보세요.";
  if (best.fits === first.fits) return `AI가 많이 추천한 ${first.brand.name}에 맞는 음료도 가장 많아요.`;
  return `AI가 많이 추천한 ${first.brand.name}보다 ${best.brand.name}에 맞는 음료가 더 많아요.`;
}

// AI 추천과 내 조건이 얼마나 다른지 카페마다 세어 보여 준다
export function BrandFit({ catalog, all }: { catalog: Catalog; all: Result[] }) {
  const rows: Fit[] = catalog.brands.map((brand) => {
    const own = all.filter((r) => r.brand.id === brand.id);
    return { brand, fits: own.filter((r) => r.passed === r.checks.length).length, total: own.length };
  });
  if (!rows.length) return null;
  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold">카페마다 지금 맞는 음료</h2>
      <p className="mt-1">{summary(rows)}</p>
      <ul className="mt-4 border-t border-espresso">
        {rows.map(({ brand, fits, total }) => (
          <li key={brand.id} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
            <div>
              <p className="font-bold">{brand.name}</p>
              <p className="text-sm text-mocha">
                <Mentions brand={brand} catalog={catalog} />
              </p>
            </div>
            <p className="shrink-0 tabular-nums">
              {total}개 중 <strong className="text-xl">{fits}개</strong>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
