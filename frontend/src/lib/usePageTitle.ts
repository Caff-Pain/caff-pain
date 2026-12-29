import { useEffect } from "react";

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Caff-Pain` : "Caff-Pain | 다음 카페 음료 고르기";
  }, [title]);
}
