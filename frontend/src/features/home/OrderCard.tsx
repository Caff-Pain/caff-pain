import { useEffect, useState } from "react";
import { DrinkIcon } from "../../components/ui/DrinkIcon";
import { Modal } from "../../components/ui/Modal";
import type { Brand, Drink } from "../catalog/types";
import { today } from "../log/dayLog";
import type { Allergen } from "../profile/types";

const STALE_DAYS = 14;

// 공식 메뉴를 확인한 지 14일이 넘은 수치는 며칠 지났는지 알린다
export function OldNote({ checkedAt }: { checkedAt: string }) {
  const [days, setDays] = useState(0);
  useEffect(() => setDays(Math.floor((Date.parse(today()) - Date.parse(checkedAt)) / 864e5)), [checkedAt]);
  if (days <= STALE_DAYS) return null;
  return (
    <p className="mt-3 bg-apricot px-4 py-3 text-sm">
      <strong>공식 메뉴를 확인한 지 {days}일 지났어요.</strong> 알레르기 성분은 주문할 때 매장에 꼭 확인해 주세요.
    </p>
  );
}

// 매장에서 직원에게 그대로 보여 주는 주문 화면
export function OrderCard({ brand, drink, allergies, onClose }: { brand: Brand; drink: Drink; allergies: Allergen[]; onClose: () => void }) {
  return (
    <Modal label="주문할 때 보여 주기" onClose={onClose}>
      <div className="bg-honey px-6 pt-7 pb-6">
        <p className="font-bold">{brand.name}에서 주문할게요</p>
        <div className="mt-3 flex items-center gap-4 pr-6">
          <DrinkIcon name={drink.name} temp={drink.temp} className="h-20 shrink-0" />
          <h2 className="text-3xl leading-tight font-extrabold">{drink.name}</h2>
        </div>
        <p className="mt-4 text-xl font-bold">
          {drink.temp === "hot" ? "따뜻하게" : "아이스로"}, {drink.sizeMl} mL 한 잔
        </p>
      </div>
      <div className="px-6 py-5">
        <p className="text-lg leading-snug font-bold">
          {allergies.length
            ? `${allergies.join(", ")} 알레르기가 있어요. 들어가거나 섞일 수 있는지 확인해 주세요.`
            : "피할 성분이 있으면 주문할 때 매장에 다시 확인해 주세요."}
        </p>
        <OldNote checkedAt={drink.checkedAt} />
        <a href={`https://map.kakao.com/link/search/${encodeURIComponent(brand.name)}`} className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-4">
          가까운 {brand.name} 찾기
        </a>
      </div>
    </Modal>
  );
}
