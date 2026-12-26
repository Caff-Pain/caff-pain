import { useState } from "react";
import { CheckGroup, Fieldset, RadioGroup } from "../../components/ui/Choice";
import { Notice } from "../../components/ui/Notice";
import { hasDiabetes } from "./rules";
import {
  type Allergen,
  CAFFEINE_CONDITIONS,
  COMMON_ALLERGENS,
  DIABETES,
  type Health,
  OTHER_ALLERGENS,
  PREGNANCY,
} from "./types";

// 회원가입과 설정에서 함께 쓰는 건강 정보 입력
export function HealthFields({ value, onChange }: { value: Health; onChange: (value: Health) => void }) {
  const set = (part: Partial<Health>) => onChange({ ...value, ...part });
  const [more, setMore] = useState(value.allergies.some((a) => OTHER_ALLERGENS.includes(a)));

  // 두 묶음이 서로의 선택을 지우지 않게 합친다
  const pickAllergies = (group: readonly Allergen[]) => (picked: Allergen[]) =>
    set({ allergies: [...value.allergies.filter((a) => !group.includes(a)), ...picked] });
  const inGroup = (group: readonly Allergen[]) => value.allergies.filter((a) => group.includes(a));

  return (
    <div className="space-y-10">
      <Fieldset legend="피해야 할 알레르기 성분" hint="고른 성분이 들어 있거나 확인할 수 없는 음료는 추천하지 않아요.">
        <CheckGroup options={COMMON_ALLERGENS} value={inGroup(COMMON_ALLERGENS)} onChange={pickAllergies(COMMON_ALLERGENS)} />
        {more ? (
          <div className="mt-2">
            <CheckGroup options={OTHER_ALLERGENS} value={inGroup(OTHER_ALLERGENS)} onChange={pickAllergies(OTHER_ALLERGENS)} />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMore(true)}
            className="mt-2 min-h-11 font-bold underline underline-offset-4"
          >
            나머지 {OTHER_ALLERGENS.length}가지 보기
          </button>
        )}
      </Fieldset>

      <Fieldset legend="당뇨병" hint="당뇨병이나 전단계를 고르면 당류가 적은 음료를 먼저 보여 줘요.">
        <RadioGroup name="diabetes" options={[...DIABETES]} value={value.diabetes} onChange={(diabetes) => set({ diabetes })} />
        {hasDiabetes(value.diabetes) && (
          <div className="mt-3">
            <Notice>하루 당류 목표는 앱이 정하지 않아요. 의료진과 정한 값이 있으면 목표에 직접 넣어 주세요.</Notice>
          </div>
        )}
      </Fieldset>

      <Fieldset
        legend="카페인을 줄이라는 안내를 받은 질환"
        hint="하나라도 고르면 조건이 비슷할 때 카페인이 적은 음료를 먼저 보여 줘요."
      >
        <CheckGroup options={CAFFEINE_CONDITIONS} value={value.conditions} onChange={(conditions) => set({ conditions })} />
      </Fieldset>

      <Fieldset legend="임신과 수유" hint="임신 중이면 카페인 참고값이 하루 300 mg으로 바뀌어요.">
        <RadioGroup name="pregnancy" options={[...PREGNANCY]} value={value.pregnancy} onChange={(pregnancy) => set({ pregnancy })} />
      </Fieldset>
    </div>
  );
}
