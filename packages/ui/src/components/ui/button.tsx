import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#171717] text-white shadow-sm hover:bg-[#0A0A0A] focus-visible:ring-[#171717]",
        primary:
          "bg-[#F97316] text-white shadow-sm hover:bg-[#EA580C] focus-visible:ring-[#F97316]",
        secondary:
          "bg-white text-[#0F2A3E] shadow-sm hover:bg-[#F3F4F6] focus-visible:ring-white",
        outline:
          "border border-[#D1D5DB] bg-white text-[#374151] shadow-sm hover:bg-[#F3F4F6] focus-visible:ring-[#3B82F6]",
        ghost:
          "text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827] focus-visible:ring-[#3B82F6]",
        link:
          "text-[#3B82F6] underline-offset-4 hover:underline focus-visible:ring-[#3B82F6]",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-10 px-5 text-sm",
        lg: "h-11 px-6 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type ?? "button"}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
