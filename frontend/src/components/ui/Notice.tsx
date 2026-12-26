import type { ReactNode } from "react";

const tone = {
  info: "bg-butter",
  warn: "bg-apricot",
};

export function Notice({
  kind = "info",
  role,
  children,
}: {
  kind?: keyof typeof tone;
  role?: "status" | "alert";
  children: ReactNode;
}) {
  return (
    <div role={role} className={`rounded px-4 py-3 ${tone[kind]}`}>
      {children}
    </div>
  );
}
