import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "../../components/ui/Button";
import type { Catalog, Drink } from "../catalog/types";
import type { Profile } from "../profile/types";
import { DayReceipt } from "./DayReceipt";
import { recentDrinks } from "./dayLog";
import { DrinkPicker } from "./DrinkPicker";
import { remainingAfter } from "./recommend";

// 오늘 마신 음료와, 마신 음료를 넣는 창
export function DrankSlide({
  catalog,
  profile,
  consumed,
  fresh,
  picking,
  onPicking,
  onAdd,
  onRemove,
  onNext,
}: {
  catalog: Catalog;
  profile: Profile;
  consumed: Drink[];
  // 맨 아래 음료를 방금 넣었는지
  fresh: boolean;
  // 휴대폰에서 선택창이 열려 있는지. 넓은 화면에서는 늘 열려 있다
  picking: boolean;
  onPicking: (open: boolean) => void;
  onAdd: (drink: Drink) => void;
  onRemove: (index: number) => void;
  onNext: () => void;
}) {
  const { brands, drinks } = catalog;
  const [recent] = useState(() => recentDrinks(3).flatMap((id) => drinks.find((d) => d.id === id) ?? []));
  const receipt = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const open = () => {
    onPicking(true);
    requestAnimationFrame(() => picker.current?.scrollIntoView({ block: "start" }));
  };
  // 음료를 넣으면 오늘 마신 음료가 보이는 곳으로 옮겨서, 무엇이 달라졌는지 보여 준다
  useEffect(() => {
    if (!fresh) return;
    const top = receipt.current?.getBoundingClientRect().top ?? 0;
    if (top >= 64 && top < window.innerHeight * 0.4) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    receipt.current?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  }, [fresh, consumed.length]);

  return (
    <div className="grid items-start gap-x-12 gap-y-6 md:grid-cols-2">
      <div ref={receipt} className="scroll-mt-20">
        <DayReceipt consumed={consumed} profile={profile} remaining={remainingAfter(profile, consumed)} fresh={fresh} onRemove={onRemove} />
        <p role="status" className="sr-only">
          {fresh && `${consumed.at(-1)?.name}, 오늘 마신 음료에 넣었어요.`}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {consumed.length > 0 && (
            <>
              <Button variant="accent" className="col-span-2 min-h-14 text-lg" onClick={onNext}>
                맞는 다음 잔 보기
              </Button>
              {!picking && (
                <Button variant="outline" className="px-1! md:hidden" onClick={open}>
                  한 잔 더 넣기
                </Button>
              )}
            </>
          )}
          <ButtonLink to="/cup" variant="outline" className={`px-1! ${consumed.length && !picking ? "md:col-span-2" : "col-span-2"}`}>
            오늘의 컵으로 보기
          </ButtonLink>
        </div>
      </div>
      <div ref={picker} className={`scroll-mt-20 ${picking ? "order-first md:order-none" : "hidden md:block"}`}>
        <DrinkPicker brands={brands} drinks={drinks} recent={recent} onPick={onAdd} />
      </div>
    </div>
  );
}
