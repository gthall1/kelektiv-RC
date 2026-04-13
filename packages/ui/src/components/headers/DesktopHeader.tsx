import { cn } from "../../lib/cn";

/**
 * Desktop_Header — top app bar with brand on the left and user pill on the right.
 * Mirrors Figma node 9966:266706 (1440 × 60, white, padding-x 104, bottom 1px #D1D5DB).
 */
export interface DesktopHeaderProps {
  brand?: string;
  userName?: string;
  className?: string;
}

function UserIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}

export function DesktopHeader({ brand = "Renovation Central", userName = "User name", className }: DesktopHeaderProps) {
  return (
    <header
      className={cn(
        "flex h-[60px] w-full items-center justify-between border-b border-[#D1D5DB] bg-white px-[104px]",
        className
      )}
    >
      <span className="text-xl font-bold text-[#F97316]">{brand}</span>
      <div className="flex items-center gap-2 text-sm font-medium text-[#1F2937]">
        <span>{userName}</span>
        <UserIcon />
      </div>
    </header>
  );
}
