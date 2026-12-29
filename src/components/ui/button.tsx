import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";
import { cx } from "@/lib/utils";

type Look = "solid" | "outline" | "quiet" | "danger";

const looks: Record<Look, string> = {
  solid: "bg-accent text-on-accent hover:bg-accent-strong",
  outline: "border border-ink/30 text-ink hover:border-ink hover:bg-ink/5",
  quiet: "text-ink hover:bg-ink/5",
  danger: "bg-danger text-white hover:brightness-90",
};

export const buttonClass = (look: Look = "solid", small = false) =>
  cx(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55",
    small ? "min-h-9 px-3 text-sm" : "min-h-11 px-5 text-[0.95rem]",
    looks[look],
  );

interface ButtonProps extends ComponentProps<"button"> {
  look?: Look;
  small?: boolean;
  busy?: boolean;
}

export function Button({ look, small, busy, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || busy} className={cx(buttonClass(look, small), className)} {...rest}>
      {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  look?: Look;
  small?: boolean;
}

export function ButtonLink({ look, small, className, ...rest }: ButtonLinkProps) {
  return <Link className={cx(buttonClass(look, small), className)} {...rest} />;
}
