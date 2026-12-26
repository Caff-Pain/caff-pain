import { Fieldset, NumberField, RadioGroup } from "../../components/ui/Choice";
import { Notice } from "../../components/ui/Notice";
import { caffeineReference, hasDiabetes } from "./rules";
import type { Profile, Temp } from "./types";

const TEMPS: { value: Temp; label: string }[] = [
  { value: "any", label: "상관없음" },
  { value: "hot", label: "따뜻하게" },
  { value: "ice", label: "아이스로" },
];
const SIZES = [
  { value: "0", label: "상관없음" },
  { value: "355", label: "355 mL 이하" },
  { value: "473", label: "473 mL 이하" },
];

// 회원가입과 설정에서 함께 쓰는 하루 목표와 취향 입력
export function GoalFields({ value, onChange }: { value: Profile; onChange: (value: Profile) => void }) {
  const set = (part: Partial<Profile>) => onChange({ ...value, ...part });
  const reference = caffeineReference(value);
  const over = reference !== null && value.caffeineGoalMg !== null && value.caffeineGoalMg > reference;

  return (
    <div className="space-y-10">
      <NumberField
        id="sugar-goal"
        label="하루 당류 목표"
        unit="g"
        min={0}
        max={200}
        value={value.sugarGoalG}
        onChange={(sugarGoalG) => set({ sugarGoalG })}
        hint={
          hasDiabetes(value.health.diabetes)
            ? "의료진과 정한 값을 넣어 주세요. 비워 두면 당류가 적은 순서로만 보여 줘요."
            : "WHO는 하루 2,000 kcal를 먹는 사람에게 약 50 g 이하를 권해요. 음료 표시에는 우유의 당도 들어 있어요."
        }
      />
      <div>
        <NumberField
          id="caffeine-goal"
          label="하루 카페인 목표"
          unit="mg"
          min={0}
          max={400}
          value={value.caffeineGoalMg}
          onChange={(caffeineGoalMg) => set({ caffeineGoalMg })}
          hint={
            reference === null
              ? "청소년은 체중 1 kg당 2.5 mg 이하가 식약처 참고값이에요. 체중을 넣으면 계산해 드려요."
              : `식약처 참고값은 하루 ${reference} mg 이하예요.`
          }
        />
        {over && (
          <div className="mt-3">
            <Notice kind="warn" role="status">참고값 {reference} mg보다 높아요.</Notice>
          </div>
        )}
      </div>
      <Fieldset legend="평소 온도">
        <RadioGroup name="temp" options={TEMPS} value={value.temp} onChange={(temp) => set({ temp })} />
      </Fieldset>
      <Fieldset legend="평소 크기">
        <RadioGroup
          name="size"
          options={SIZES}
          value={String(value.maxSizeMl ?? 0)}
          onChange={(size) => set({ maxSizeMl: Number(size) || null })}
        />
      </Fieldset>
    </div>
  );
}
