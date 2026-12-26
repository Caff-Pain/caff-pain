import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { startKakaoLogin } from "../../api/account";
import { errorText } from "../../api/client";
import { Button } from "../../components/ui/Button";
import { NumberField } from "../../components/ui/Choice";
import { Notice } from "../../components/ui/Notice";
import { usePageTitle } from "../../lib/usePageTitle";
import { GoalFields } from "../profile/GoalFields";
import { HealthFields } from "../profile/HealthFields";
import { caffeineReference, defaultSugarGoal, isAllowedBirthYear, isMinor } from "../profile/rules";
import { EMPTY_HEALTH, type Profile } from "../profile/types";
import { basicError, goalError } from "../profile/validate";
import { useAuth } from "./AuthContext";
import { AuthLayout } from "./AuthLayout";
import { KakaoButton } from "./KakaoButton";

const STEPS = ["약관 동의", "기본 정보", "건강 정보", "목표와 취향"];

const EMPTY: Profile = {
  birthYear: 0,
  weightKg: null,
  healthConsent: false,
  health: EMPTY_HEALTH,
  sugarGoalG: null,
  caffeineGoalMg: null,
  temp: "any",
  maxSizeMl: null,
};

export function SignupPage() {
  usePageTitle("회원가입");
  const { account, status, save, withdraw } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [nickname, setNickname] = useState("");
  const [birthYear, setBirthYear] = useState<number | null>(null);
  const [profile, setProfile] = useState<Profile>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status !== "signup") return;
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [step, status]);

  // 체험 중인 사람은 여기서 진짜 계정으로 넘어갈 수 있다
  if (account && !account.guest) return <Navigate to="/app" replace />;

  const go = (next: number) => {
    setError(null);
    setStep(next);
  };

  // 서버에 요청하는 동안 버튼을 막고, 실패하면 이유를 보여 준다
  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  const submit = async () => {
    if (step === 0) {
      if (!agreed) return setError("필수 약관에 동의해 주세요.");
      if (!profile.healthConsent) setProfile({ ...profile, health: EMPTY_HEALTH });
      return go(1);
    }
    if (step === 1) {
      const problem = basicError(nickname, birthYear, profile.weightKg);
      if (problem) return setError(problem);
      setProfile({ ...profile, birthYear: birthYear! });
      return go(2);
    }
    if (step === 2) {
      // 건강 정보에 맞춰 목표의 시작값을 채운다
      setProfile({
        ...profile,
        sugarGoalG: defaultSugarGoal(profile.health.diabetes),
        caffeineGoalMg: caffeineReference(profile),
      });
      return go(3);
    }
    const problem = goalError(profile);
    if (problem) return setError(problem);
    await run(async () => {
      await save({ nickname: nickname.trim(), guest: false, profile });
      navigate("/app");
    });
  };

  if (status !== "signup") {
    return (
      <AuthLayout>
        <h1 className="text-3xl font-bold">회원가입</h1>
        <p className="mt-3 text-lg text-mocha">
          카카오 계정으로 가입하고, 추천에 쓸 정보를 한 번만 입력하면 돼요. 1분 정도 걸려요.
        </p>
        <div className="mt-8">
          <KakaoButton label="카카오로 가입하기" onClick={startKakaoLogin} />
        </div>
        <p className="mt-8">
          이미 가입했나요?{" "}
          <Link to="/login" className="font-bold underline underline-offset-4">
            로그인
          </Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout wide>
      <ol className="flex gap-2" aria-label="가입 단계">
        {STEPS.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 border-t-4 pt-2 text-sm font-bold sm:text-base ${i <= step ? "border-tangerine" : "border-line text-mocha"}`}
          >
            {name}
          </li>
        ))}
      </ol>
      <form
        noValidate
        className="mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
          {STEPS[step]}
        </h1>
        <div className="mt-6">
          {step === 0 && (
            <div className="space-y-4">
              <Consent checked={agreed} onChange={setAgreed} title="(필수) 이용약관과 개인정보 처리방침에 동의해요">
                <Link to="/terms" className="font-bold underline underline-offset-4">
                  이용약관
                </Link>
                {", "}
                <Link to="/privacy" className="font-bold underline underline-offset-4">
                  개인정보 처리방침
                </Link>
              </Consent>
              <Consent
                checked={profile.healthConsent}
                onChange={(healthConsent) => setProfile({ ...profile, healthConsent })}
                title="(선택) 맞춤 추천을 위해 건강 정보를 수집하는 데 동의해요"
              >
                알레르기, 당뇨병, 카페인을 줄여야 하는 질환, 임신과 수유 여부를 추천에만 써요. 동의하지 않아도 가입할 수 있고,
                설정에서 언제든 철회할 수 있어요.
              </Consent>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-8">
              <div>
                <label htmlFor="nickname" className="text-lg font-bold">
                  부를 이름
                </label>
                <input
                  id="nickname"
                  value={nickname}
                  maxLength={20}
                  autoComplete="nickname"
                  onChange={(e) => setNickname(e.target.value)}
                  className="mt-2 block min-h-12 w-full max-w-sm rounded border border-[#c9b5ab] px-4 text-lg font-bold outline-none focus:border-espresso"
                />
              </div>
              <NumberField
                id="birth-year"
                label="태어난 해"
                unit="년"
                min={1900}
                max={2100}
                value={birthYear}
                onChange={setBirthYear}
                hint="나이에 맞는 카페인 참고값을 정할 때 써요. 만 14세 이상만 가입할 수 있어요."
              />
              {birthYear !== null && isAllowedBirthYear(birthYear) && isMinor(birthYear) && (
                <NumberField
                  id="weight"
                  label="체중 (선택)"
                  unit="kg"
                  min={20}
                  max={250}
                  value={profile.weightKg}
                  onChange={(weightKg) => setProfile({ ...profile, weightKg })}
                  hint="청소년의 카페인 참고값은 체중으로 정해요."
                />
              )}
            </div>
          )}

          {step === 2 &&
            (profile.healthConsent ? (
              <HealthFields value={profile.health} onChange={(health) => setProfile({ ...profile, health })} />
            ) : (
              <Notice>
                <p className="font-bold">건강 정보 수집에 동의하지 않아 이 단계는 건너뛰어요.</p>
                <p className="mt-1">추천에 알레르기가 반영되지 않아요. 나중에 설정에서 추가할 수 있어요.</p>
              </Notice>
            ))}

          {step === 3 && <GoalFields value={profile} onChange={setProfile} />}
        </div>

        {error && (
          <div className="mt-6">
            <Notice kind="warn" role="alert">
              {error}
            </Notice>
          </div>
        )}
        <div className="mt-10 flex gap-3">
          {step === 0 ? (
            <Button variant="outline" disabled={busy} onClick={() => void run(() => withdraw("/"))}>
              가입 취소
            </Button>
          ) : (
            <Button variant="outline" disabled={busy} onClick={() => go(step - 1)}>
              이전
            </Button>
          )}
          <Button type="submit" className="flex-1" disabled={busy}>
            {step === 3 ? "가입하고 추천 보기" : "다음"}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}

function Consent({
  checked,
  onChange,
  title,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded border border-[#c9b5ab] p-5 has-checked:border-espresso">
      <label className="flex gap-3 text-lg font-bold">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 size-5 shrink-0 accent-espresso"
        />
        {title}
      </label>
      <div className="mt-2 pl-8 text-mocha">{children}</div>
    </div>
  );
}
