import type { ButtonHTMLAttributes } from "react";
import { Link } from "react-router";

const styles = {
  primary: "bg-espresso text-white hover:bg-mocha",
  accent: "bg-tangerine text-espresso hover:bg-honey",
  outline: "border border-espresso text-espresso hover:bg-espresso hover:text-white",
  quiet: "text-espresso underline decoration-line decoration-2 underline-offset-4 hover:decoration-espresso",
  danger: "bg-rust text-white hover:bg-espresso",
};
// 글꼴의 글자가 조금 위에 앉아서 위쪽을 띄워 가운데를 맞춘다
const base =
  "inline-flex min-h-12 pt-[3px] items-center justify-center gap-2 rounded px-5 text-center font-bold press disabled:opacity-45";

type Variant = keyof typeof styles;

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  to,
  variant = "primary",
  className = "",
  children,
}: {
  to: string;
  variant?: Variant;
  className?: string;
  children: string;
}) {
  return (
    <Link to={to} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </Link>
  );
}
