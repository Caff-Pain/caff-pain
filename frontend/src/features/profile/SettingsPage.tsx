import { useState } from "react";
import { errorText } from "../../api/client";
import { Button, ButtonLink } from "../../components/ui/Button";
import { Notice } from "../../components/ui/Notice";
import { usePageTitle } from "../../lib/usePageTitle";
import { useAuth } from "../auth/AuthContext";
import { GoalFields } from "./GoalFields";
import { HealthFields } from "./HealthFields";
import { type Account, EMPTY_HEALTH } from "./types";
import { goalError } from "./validate";
import { WithdrawDialog } from "./WithdrawDialog";

const TABS = [
  { id: "health", label: "건강 정보" },
  { id: "goal", label: "목표와 취향" },
  { id: "account", label: "계정" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function SettingsPage() {
  const { account } = useAuth();
  // RequireAuth 안에서만 열리지만, 로그아웃하는 순간에는 비어 있을 수 있다
  return account ? <Settings account={account} /> : null;
}

function Settings({ account }: { account: Account }) {
  usePageTitle("설정");
  const { save } = useAuth();
  const [tab, setTab] = useState<Tab>("health");
  const [draft, setDraft] = useState(account);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { profile } = draft;
  const dirty = JSON.stringify(draft) !== JSON.stringify(account);

  const edit = (next: Account) => {
    setDraft(next);
    setMessage(null);
  };
  const setProfile = (part: Partial<typeof profile>) => edit({ ...draft, profile: { ...profile, ...part } });

  const submit = async () => {
    const problem = draft.nickname.trim() ? goalError(profile) : "부를 이름을 입력해 주세요.";
    if (problem) return setMessage({ ok: false, text: problem });
    // 동의를 철회하면 건강 정보도 함께 지운다
    const next: Account = {
      ...draft,
      nickname: draft.nickname.trim(),
      profile: { ...profile, health: profile.healthConsent ? profile.health : EMPTY_HEALTH },
    };
    setSaving(true);
    try {
      setDraft(await save(next));
      setMessage({ ok: true, text: account.guest ? "바꿨어요. 체험을 끝내면 사라져요." : "저장했어요." });
    } catch (e) {
      setMessage({ ok: false, text: errorText(e) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold">설정</h1>
        <ButtonLink to="/app" variant="quiet" className="px-0!">
          추천으로 돌아가기
        </ButtonLink>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="설정 메뉴" className="flex gap-1 overflow-x-auto lg:flex-col">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
              className={`min-h-12 shrink-0 rounded px-4 text-left font-bold ${tab === t.id ? "bg-honey" : "hover:bg-butter"}`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {tab === "health" && (
            <section aria-label="건강 정보">
              <label className="flex gap-3 rounded border border-[#c9b5ab] p-5 has-checked:border-espresso">
                <input
                  type="checkbox"
                  checked={profile.healthConsent}
                  onChange={(e) => setProfile({ healthConsent: e.target.checked })}
                  className="mt-1 size-5 shrink-0 accent-espresso"
                />
                <span>
                  <span className="block text-lg font-bold">건강 정보를 추천에 쓰는 데 동의해요</span>
                  <span className="mt-1 block text-mocha">체크를 끄고 저장하면 입력한 건강 정보를 바로 지워요.</span>
                </span>
              </label>
              <div className="mt-10">
                {profile.healthConsent ? (
                  <HealthFields value={profile.health} onChange={(health) => setProfile({ health })} />
                ) : (
                  <Notice kind="warn">
                    {account.profile.healthConsent
                      ? "저장하면 알레르기와 질환 정보가 지워지고, 추천에도 반영되지 않아요."
                      : "추천에 알레르기가 반영되지 않고 있어요."}
                  </Notice>
                )}
              </div>
            </section>
          )}

          {tab === "goal" && (
            <section aria-label="목표와 취향">
              <GoalFields value={profile} onChange={(next) => edit({ ...draft, profile: next })} />
            </section>
          )}

          {tab === "account" && (
            <section aria-label="계정" className="space-y-10">
              <div>
                <label htmlFor="nickname" className="text-lg font-bold">
                  부를 이름
                </label>
                <input
                  id="nickname"
                  value={draft.nickname}
                  maxLength={20}
                  onChange={(e) => edit({ ...draft, nickname: e.target.value })}
                  className="mt-2 block min-h-12 w-full max-w-sm rounded border border-[#c9b5ab] px-4 text-lg font-bold outline-none focus:border-espresso"
                />
              </div>
              <dl className="grid max-w-sm grid-cols-2 gap-y-2">
                <dt className="text-mocha">로그인 방법</dt>
                <dd className="font-bold">{account.guest ? "체험 프로필" : "카카오"}</dd>
                <dt className="text-mocha">태어난 해</dt>
                <dd className="font-bold">{profile.birthYear}년</dd>
              </dl>
              {!account.guest && (
                <div className="border-t border-line pt-8">
                  <h2 className="text-lg font-bold">회원 탈퇴</h2>
                  <p className="mt-1 max-w-prose text-mocha">프로필과 건강 정보를 지워요. 지운 정보는 되돌릴 수 없어요.</p>
                  <Button variant="danger" className="mt-4" onClick={() => setLeaving(true)}>
                    회원 탈퇴
                  </Button>
                </div>
              )}
            </section>
          )}

          <div className="sticky bottom-0 mt-12 flex flex-wrap items-center gap-4 border-t border-line bg-white py-4">
            <Button type="submit" disabled={!dirty || saving}>
              변경 저장
            </Button>
            {dirty && !saving && (
              <Button variant="quiet" onClick={() => edit(account)}>
                되돌리기
              </Button>
            )}
            <p role="status" className={message && !message.ok ? "font-bold text-rust" : "font-bold"}>
              {message?.text ?? (dirty ? "저장하지 않은 변경이 있어요." : "")}
            </p>
          </div>
        </form>
      </div>
      <WithdrawDialog open={leaving} onClose={() => setLeaving(false)} />
    </div>
  );
}
