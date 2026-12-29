import { COMPANIES } from "@/lib/seed";
import { cx } from "@/lib/utils";

const SPARE = ["#0f6e5c", "#1f3a93", "#8a4b08", "#7a2a8c", "#b3261e"];

/** A plain printed initial. Companies added later get a steady colour from their name. */
export function CompanyMark({ name, className }: { name: string; className?: string }) {
  const code = [...name].reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <span aria-hidden style={{ background: COMPANIES[name]?.color ?? SPARE[code % SPARE.length] }} className={cx("grid size-12 shrink-0 place-items-center text-2xl font-black text-white", className)}>
      {name.trim()[0]?.toUpperCase()}
    </span>
  );
}
