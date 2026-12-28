import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";

// 자료가 없거나, 늦거나, 실패했을 때 화면에 보이는 안내를 모두 여기에 둔다

// 처음 불러오는 중. 4초가 넘으면 slow가 켜진다
export function Loading({ slow }: { slow: boolean }) {
  return (
    <p role="status" className="text-mocha">
      {slow ? "조금 오래 걸리고 있어요. 잠시만 기다려 주세요." : "AI가 추천한 카페를 불러오고 있어요."}
    </p>
  );
}

// 요청이 실패했고 저장해 둔 자료도 없을 때
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="status">
      <p className="font-bold">{message}</p>
      <Button className="mt-4" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}

// 요청은 됐지만 GenRank.com 결과가 비었을 때
export function NoData({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState title="지금은 보여 드릴 카페와 음료가 없어요" actions={<Button onClick={onRetry}>다시 확인</Button>}>
      GenRank.com에서 새 측정이 나오는 중일 수 있어요. 잠시 뒤 다시 확인해 주세요.
    </EmptyState>
  );
}

// 새 자료는 늦거나 실패했지만 저장해 둔 자료로 화면을 보여 주는 동안 맨 위에 띄운다
export function SavedNotice({ failed, week, onRetry }: { failed: boolean; week: string; onRetry: () => void }) {
  return (
    <div role="status" className="bg-apricot">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 sm:px-8">
        <p>
          <strong>{failed ? "새 자료를 받지 못했어요." : "새 자료를 받는 데 오래 걸리고 있어요."}</strong> 저장해 둔 {week} 주 측정
          자료를 보여 드려요.
        </p>
        {failed && (
          <Button variant="outline" className="min-h-11!" onClick={onRetry}>
            다시 시도
          </Button>
        )}
      </div>
    </div>
  );
}
