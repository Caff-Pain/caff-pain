import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { useCatalog } from "../catalog/CatalogContext";
import { recentDrinks } from "./dayLog";
import { useStart } from "./useStart";

// 첫 화면에 카페마다 하나씩 놓는 음료
const CHOICES = ["compose-06", "mega-07", "paik-07", "starbucks-11"];

// 첫 화면에서 아까 마신 음료를 누르면 바로 추천을 본다
export function QuickStart() {
  const { catalog } = useCatalog();
  const start = useStart();
  // 미리 만든 HTML과 같게 그린 다음에 최근에 마신 음료를 앞에 둔다
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => setRecent(recentDrinks(CHOICES.length)), []);
  const ids = [...new Set([...recent, ...CHOICES])].slice(0, CHOICES.length);
  const drinks = ids.flatMap((id) => catalog?.drinks.find((d) => d.id === id) ?? []);

  return (
    <section aria-labelledby="quick-start" className="mt-7">
      <h2 id="quick-start" className="text-lg font-bold">
        아까 뭐 마셨어요?
      </h2>
      <ul className="mt-3 grid max-w-xl gap-2 sm:grid-cols-2">
        {drinks.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => start(d.id)}
              className="flex min-h-14 w-full items-center gap-3 rounded bg-white px-3 py-2 text-left press hover:bg-butter"
            >
              <DrinkIcon name={d.name} temp={d.temp} className="h-10 w-9 shrink-0" />
              <span className="min-w-0">
                <span className="block font-bold">{d.name}</span>
                <span className="block text-sm text-mocha">
                  {catalog?.brands.find((b) => b.id === d.brandId)?.name}
                  {recent.includes(d.id) && ", 최근에 마심"}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button className="mt-3" onClick={() => start()}>
        {drinks.length ? "다른 음료에서 찾기" : "추천 보기"}
      </Button>
    </section>
  );
}
