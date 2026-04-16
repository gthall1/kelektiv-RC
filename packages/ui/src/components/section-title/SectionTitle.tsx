import { type ElementType, type ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * Shared blue bold section heading. Matches the typographic style used
 * for `BlockContainer` labels and `ModalCard` titles in the Figma frame:
 *   `text-xl font-bold tracking-tight text-[#3B82F6]`
 *
 * Previously this exact class string was duplicated in multiple domain
 * components. Centralizing it here means a single edit when the design
 * team updates the section-heading type style.
 */

type SectionTitleSize = "md" | "lg";

export interface SectionTitleProps {
  children: ReactNode;
  /** Render element. Defaults to `<h3>`. Pass `"span"` for inline label usage. */
  as?: ElementType;
  /** Size bucket. `md` is 20px (BlockContainer label, ModalCard title). `lg` is 24px. */
  size?: SectionTitleSize;
  /** Optional leading icon node. */
  icon?: ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<SectionTitleSize, string> = {
  md: "text-xl",
  lg: "text-2xl",
};

export function SectionTitle({
  children,
  as: Comp = "h3",
  size = "md",
  icon,
  className,
}: SectionTitleProps) {
  const content = (
    <Comp
      className={cn(
        SIZE_CLASSES[size],
        "font-bold tracking-tight text-[#3B82F6]",
        className
      )}
    >
      {children}
    </Comp>
  );

  if (!icon) return content;

  return (
    <div className="flex items-center gap-2.5">
      {icon}
      {content}
    </div>
  );
}
