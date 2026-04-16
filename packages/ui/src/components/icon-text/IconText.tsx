import { type ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * Shared "icon + text" row. Used across BidsTableCard's 6 info items,
 * its footer status/timestamp, its company-name location badge, and
 * anywhere else a component needs to render a small glyph followed by
 * a label. Consolidates what used to be ~15 hand-rolled
 * `<div className="flex items-center gap-..."><icon/><span/></div>`
 * instances into one reusable primitive.
 */

export interface IconTextProps {
  /** The leading icon node. Typically one of the icons from Icons.tsx. */
  icon: ReactNode;
  /** The text / content to render next to the icon. */
  children: ReactNode;
  /** Tailwind gap class override. Defaults to `gap-2.5`. */
  gap?: "gap-1" | "gap-1.5" | "gap-2" | "gap-2.5" | "gap-3";
  /** Extra classes for the wrapper. */
  className?: string;
  /** Render the container as an inline element instead of a block flex row. */
  inline?: boolean;
}

export function IconText({
  icon,
  children,
  gap = "gap-2.5",
  className,
  inline = false,
}: IconTextProps) {
  return (
    <div
      className={cn(
        inline ? "inline-flex" : "flex",
        "items-center",
        gap,
        className
      )}
    >
      {icon}
      <span>{children}</span>
    </div>
  );
}
