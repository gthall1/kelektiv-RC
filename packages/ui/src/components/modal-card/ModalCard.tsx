import { type ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * Comparison_Modal_Card — info card with an icon, title, and either
 * a list of label-value rows or free-form text.
 *
 * Mirrors Figma node 9966:239228. 928 × 258 wraps two cards side by side
 * (License + Contractor notes), each ~440 wide.
 *
 * Title is bold blue (#3B82F6). Row labels are uppercase gray-500.
 * Card has soft shadow and gray-200 border.
 */

export interface ModalCardRow {
  label: string;
  value: ReactNode;
}

export interface ModalCardProps {
  icon?: ReactNode;
  title: string;
  rows?: ModalCardRow[];
  body?: ReactNode;
  className?: string;
}

export function ModalCard({ icon, title, rows, body, className }: ModalCardProps) {
  return (
    <section
      className={cn(
        "w-[440px] rounded-md border border-[#E5E7EB] bg-white p-6 shadow-sm",
        className
      )}
    >
      <header className="mb-5 flex items-center gap-2.5">
        {icon}
        <h3 className="text-xl font-bold tracking-tight text-[#3B82F6]">{title}</h3>
      </header>
      {rows ? (
        <dl className="grid grid-cols-[max-content_1fr] gap-x-8 gap-y-4 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="font-semibold uppercase tracking-wider text-[#6B7280]">
                {row.label}:
              </dt>
              <dd className="text-[#171717]">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {body ? (
        <div className="text-base leading-relaxed text-[#374151]">{body}</div>
      ) : null}
    </section>
  );
}
