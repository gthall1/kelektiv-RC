import { UsersIcon } from "../icons/Icons";
import { cn } from "../../lib/cn";

/**
 * Desktop_Header — top app bar with brand on the left and user pill on the right.
 * Mirrors Figma node 9966:266706.
 */
export interface DesktopHeaderProps {
  brand?: string;
  userName?: string;
  className?: string;
}

export function DesktopHeader({
  brand = "Renovation Central",
  userName = "User name",
  className,
}: DesktopHeaderProps) {
  return (
    <header
      className={cn(
        "flex h-[60px] w-full items-center justify-between border-b border-input bg-background px-[104px]",
        className
      )}
    >
      <span className="text-xl font-bold text-primary">{brand}</span>
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <span>{userName}</span>
        <UsersIcon className="h-[22px] w-[22px]" />
      </div>
    </header>
  );
}
