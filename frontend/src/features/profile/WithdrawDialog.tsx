import { useEffect, useRef, useState } from "react";
import { errorText } from "../../api/client";
import { Button } from "../../components/ui/Button";
import { Notice } from "../../components/ui/Notice";
import { useAuth } from "../auth/AuthContext";

const CONFIRM = "탈퇴";

export function WithdrawDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { withdraw } = useAuth();
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setText("");
      setError(null);
      dialog.current?.showModal();
    } else {
      dialog.current?.close();
    }
  }, [open]);

  const leave = async () => {
    if (text !== CONFIRM) return;
    setBusy(true);
    try {
      await withdraw("/?withdrawn=1");
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="withdraw-title"
      className="modal m-auto w-[min(28rem,calc(100vw-2.5rem))] rounded p-6 text-espresso backdrop:bg-espresso/70 sm:p-8"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void leave();
        }}
      >
        <h2 id="withdraw-title" className="text-2xl font-bold">
          정말 탈퇴할까요?
        </h2>
        <p className="mt-3">다음 정보를 지우고, 지운 뒤에는 되돌릴 수 없어요.</p>
        <ul className="mt-2 list-disc pl-5">
          <li>이름과 태어난 해</li>
          <li>알레르기와 질환 정보, 동의 기록</li>
          <li>하루 목표와 취향</li>
        </ul>
        <label htmlFor="withdraw-confirm" className="mt-6 block font-bold">
          확인을 위해 ‘{CONFIRM}’를 입력해 주세요
        </label>
        <input
          id="withdraw-confirm"
          value={text}
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
          className="mt-2 min-h-12 w-full rounded border border-[#c9b5ab] px-4 text-lg outline-none focus:border-espresso"
        />
        {error && (
          <div className="mt-4">
            <Notice kind="warn" role="alert">
              {error}
            </Notice>
          </div>
        )}
        <div className="mt-6 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            계속 쓰기
          </Button>
          <Button type="submit" variant="danger" className="flex-1" disabled={busy || text !== CONFIRM}>
            탈퇴하기
          </Button>
        </div>
      </form>
    </dialog>
  );
}
