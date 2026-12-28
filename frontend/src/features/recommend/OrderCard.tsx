import { useEffect, useRef } from "react";
import { Button } from "../../components/ui/Button";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import type { Allergen } from "../profile/types";
import type { Result } from "./types";

// 매장에서 직원에게 그대로 보여 주는 주문 화면
export function OrderCard({
  result,
  allergies,
  open,
  onClose,
  onDrink,
}: {
  result: Result;
  allergies: Allergen[];
  open: boolean;
  onClose: () => void;
  onDrink: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { brand, drink } = result;

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="order-title"
      className="modal m-auto w-[min(28rem,calc(100vw-2.5rem))] rounded text-espresso backdrop:bg-espresso/70"
    >
      <div className="bg-honey px-6 pt-7 pb-6 sm:px-8">
        <p className="font-bold">{brand.name}에서 주문할게요</p>
        <div className="mt-3 flex items-center gap-4">
          <DrinkIcon name={drink.name} temp={drink.temp} className="h-20 shrink-0" />
          <h2 id="order-title" className="text-3xl leading-tight font-extrabold">
            {drink.name}
          </h2>
        </div>
        <p className="mt-4 text-xl font-bold">
          {drink.temp === "hot" ? "따뜻하게" : "아이스로"}, {drink.sizeMl} mL 한 잔
        </p>
      </div>
      <div className="px-6 py-6 sm:px-8">
        {allergies.length > 0 && (
          <p className="mb-6 text-xl leading-snug font-bold">
            {allergies.join(", ")} 알레르기가 있어요. 들어가거나 섞일 수 있는지 확인해 주세요.
          </p>
        )}
        {result.daysOld !== null && (
          <p className="mb-6 bg-apricot px-4 py-3">공식 메뉴를 확인한 지 {result.daysOld}일 지난 정보예요. 성분이 바뀌지 않았는지 물어봐 주세요.</p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button variant="accent" className="flex-1" onClick={onDrink}>
            마셨어요
          </Button>
          <Button variant="outline" className="flex-1" onClick={onClose}>
            닫기
          </Button>
        </div>
      </div>
    </dialog>
  );
}
