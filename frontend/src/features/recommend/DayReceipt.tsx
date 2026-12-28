import type { Profile } from "../profile/types";
import type { Remaining } from "./recommend";
import { amount } from "../catalog/format";
import type { Drink } from "../catalog/types";

function Gauge({ label, unit, goal, left, color }: { label: string; unit: string; color: string; goal: number | null; left: number | null }) {
  if (goal === null || left === null) {
    return (
      <div className="flex justify-between gap-4">
        <span className="font-bold">{label}</span>
        <span className="text-mocha">목표를 정하지 않았어요</span>
      </div>
    );
  }
  const over = left < 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-bold">{label}</span>
        <span>
          <strong className="text-2xl font-bold tabular-nums">{Math.abs(left)}</strong> {unit} {over ? "넘었어요" : "남음"}
        </span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-transform duration-300 ease-in-out ${over ? "bg-rust" : color}`}
          style={{ transform: `translateX(${over || goal === 0 ? 0 : (left / goal) * 100 - 100}%)` }}
        />
      </div>
      <p className="mt-1 text-mocha">
        하루 목표 {goal} {unit}
      </p>
    </div>
  );
}

// 오늘 마신 음료가 한 줄씩 찍히는 영수증
export function DayReceipt({
  consumed,
  profile,
  remaining,
  fresh = false,
  onRemove,
}: {
  consumed: Drink[];
  profile: Profile;
  remaining: Remaining;
  // 맨 아래 음료를 방금 넣었는지
  fresh?: boolean;
  onRemove?: (index: number) => void;
}) {
  return (
    <div className="receipt-edge bg-butter px-5 pt-6 sm:px-6">
      <h2 className="text-xl font-bold">오늘 마신 음료</h2>
      {consumed.length === 0 ? (
        <p className="mt-3 text-mocha">아직 없어요. 아까 마신 음료를 골라 주세요.</p>
      ) : (
        <ul className="mt-2">
          {consumed.map((d, i) => (
            <li
              key={`${d.id}-${i}`}
              className={`flex items-center justify-between gap-3 border-b border-dashed border-mocha/40 py-2 ${fresh && i === consumed.length - 1 ? "-mx-2 animate-rise bg-honey px-2" : ""}`}
            >
              <div>
                <p className="font-bold">{d.name}</p>
                <p className="text-mocha">
                  당류 {amount(d.sugarG, "g")}, 카페인 {amount(d.caffeineMg, "mg")}
                </p>
              </div>
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  className="min-h-11 shrink-0 px-2 font-bold underline underline-offset-4"
                >
                  빼기<span className="sr-only">: {d.name}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 space-y-4">
        <Gauge label="당류" unit="g" color="bg-tangerine" goal={profile.sugarGoalG} left={remaining.sugarG} />
        <Gauge label="카페인" unit="mg" color="bg-mocha" goal={profile.caffeineGoalMg} left={remaining.caffeineMg} />
        {consumed.some((d) => d.sugarG === null || d.caffeineMg === null) && (
          <p className="text-sm text-mocha">수치를 공개하지 않은 음료가 있어 실제로는 더 적게 남았을 수 있어요.</p>
        )}
      </div>
    </div>
  );
}
