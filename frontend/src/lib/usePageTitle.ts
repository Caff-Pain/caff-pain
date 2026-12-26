import { useEffect } from "react";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | 아까 마신 거까지` : "아까 마신 거까지 | Caff-Pain";
  }, [title]);
}
