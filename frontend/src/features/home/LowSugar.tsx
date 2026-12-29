import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import type { Health } from "../profile/types";

// 당뇨병이 있는 사람이 저혈당일 때는 추천을 멈춘다
export function LowSugar({ health }: { health: Health }) {
  const [open, setOpen] = useState(false);
  if (health.diabetes === "none" || health.diabetes === "no_answer") return null;
  return (
    <>
      <Button variant="quiet" className="min-h-11! px-0!" onClick={() => setOpen(true)}>
        지금 저혈당 증상이 있어요
      </Button>
      {open && (
        <Modal label="추천을 멈췄어요" onClose={() => setOpen(false)}>
          <div className="bg-apricot p-6" role="alert">
            <h2 className="text-2xl font-bold">추천을 멈췄어요</h2>
            <p className="mt-2">
              저혈당일 때는 당류를 줄인 음료가 맞지 않아요. 의료진에게 안내받은 대처를 먼저 해 주세요. 의식이 흐려지거나 나아지지 않으면
              119에 연락하세요.
            </p>
          </div>
        </Modal>
      )}
    </>
  );
}
