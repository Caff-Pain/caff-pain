import { type FormEvent, useState } from "react";
import { Link } from "react-router";
import { Page } from "../../components/layout/Page";
import { Button } from "../../components/ui/Button";
import { Notice } from "../../components/ui/Notice";
import { SITE } from "../../lib/site";

const TOPICS = ["서비스 이용", "틀린 음료 정보", "브랜드 정보 추가", "개인정보", "제휴와 기타"];
const field =
  "mt-2 w-full rounded border border-[#c9b5ab] bg-white px-4 text-lg outline-none focus:border-espresso";

export function ContactPage() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [body, setBody] = useState("");
  const [state, setState] = useState<"edit" | "empty" | "opened" | "copied" | "blocked">("edit");
  const text = `[${topic}]\n${body.trim()}`;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return setState("empty");
    const subject = encodeURIComponent(`[${SITE.service}] ${topic}`);
    window.location.href = `mailto:${SITE.contactEmail}?subject=${subject}&body=${encodeURIComponent(body.trim())}`;
    setState("opened");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("blocked");
    }
  };

  return (
    <Page title="문의" lead="틀린 음료 정보를 알려 주시면 가장 먼저 확인할게요.">
      <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <form noValidate onSubmit={submit} className="space-y-6">
          <div>
            <label htmlFor="topic" className="text-lg font-bold">
              문의 종류
            </label>
            <select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={`${field} min-h-12`}>
              {TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="message" className="text-lg font-bold">
              내용
            </label>
            <textarea
              id="message"
              rows={8}
              maxLength={1000}
              value={body}
              aria-describedby="message-hint"
              onChange={(e) => {
                setBody(e.target.value);
                setState("edit");
              }}
              className={`${field} py-3`}
            />
            <p id="message-hint" className="mt-2 text-mocha">
              질환 같은 건강 정보나 비밀번호는 적지 말아 주세요.
            </p>
          </div>
          {state === "empty" && (
            <Notice kind="warn" role="alert">
              내용을 입력해 주세요.
            </Notice>
          )}
          {(state === "opened" || state === "copied" || state === "blocked") && (
            <Notice role="status">
              <p className="font-bold">메일 앱에서 보내기를 눌러야 문의가 접수돼요.</p>
              <p className="mt-1">메일 앱이 열리지 않으면 내용을 복사해 {SITE.contactEmail}으로 보내 주세요.</p>
              <Button variant="outline" className="mt-3" onClick={copy}>
                {state === "copied" ? "복사했어요" : "내용 복사"}
              </Button>
              {state === "blocked" && <p className="mt-2">복사하지 못했어요. 위 내용을 직접 선택해 복사해 주세요.</p>}
            </Notice>
          )}
          <Button type="submit">메일로 문의하기</Button>
        </form>
        <aside className="self-start bg-butter p-6">
          <h2 className="font-bold">먼저 확인해 보세요</h2>
          <p className="mt-2">
            추천 순서, 알레르기 표시, 탈퇴는{" "}
            <Link to="/faq" className="font-bold underline underline-offset-4">
              Q&A
            </Link>
            에 답이 있어요.
          </p>
          <h2 className="mt-6 font-bold">메일</h2>
          <p className="mt-2">
            <a href={`mailto:${SITE.contactEmail}`} className="font-bold break-all underline underline-offset-4">
              {SITE.contactEmail}
            </a>
          </p>
        </aside>
      </div>
    </Page>
  );
}
