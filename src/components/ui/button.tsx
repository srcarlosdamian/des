import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium shadow-ds-control ring-offset-background transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.99]",
  {
    variants: {
      variant: {
        // Shadcn + Folio4 Core Variants
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover",
        stone:
          "bg-stone text-foreground hover:bg-coffee-200 dark:hover:bg-neutral-700 shadow-none",
        shell:
          "bg-shell text-foreground hover:bg-stone shadow-none",
        outline:
          "border border-border bg-transparent text-foreground hover:bg-shell",
        filter:
          "border border-border bg-background text-foreground hover:bg-shell",
        ghost:
          "bg-transparent text-foreground hover:bg-shell shadow-none",
        destructive:
          "bg-destructive text-destructive-foreground hover:opacity-90",
        link:
          "text-primary-600 dark:text-primary-300 underline-offset-4 hover:underline shadow-none px-0",

        // Material Design 3 Hierarchy Variants (kept at ergonomic shadcn heights!)
        "m3-filled":
          "bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-300 dark:text-neutral-950 dark:hover:bg-primary-200",
        "m3-tonal":
          "bg-primary-100 text-primary-900 hover:bg-primary-200 dark:bg-primary-900/70 dark:text-primary-100 dark:hover:bg-primary-800 shadow-none",
        "m3-elevated":
          "bg-background text-primary-700 dark:text-primary-300 border border-border/50 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)] hover:bg-primary-50/40",
        "m3-outlined":
          "border border-coffee-300 dark:border-neutral-700 bg-transparent text-primary-700 dark:text-primary-300 hover:bg-primary-50/60 dark:hover:bg-primary-950/40 shadow-none",
        "m3-text":
          "bg-transparent text-primary-700 dark:text-primary-300 hover:bg-primary-100/60 dark:hover:bg-primary-900/40 shadow-none",

        // Notem / Mindful Reader Tactile Variants
        notem:
          "bg-[#2E3538] text-white hover:bg-[#1F2427] dark:bg-[#F5F5F5] dark:text-[#121212] dark:hover:bg-white shadow-[inset_0_-1px_0_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.06)]",
        "notem-soft":
          "bg-[#EEF2FA] text-[#3E65B9] hover:bg-[#E1E9F8] border border-[#3E65B9]/15 dark:bg-[#1E293B] dark:text-[#93B4F7] dark:border-[#93B4F7]/20 shadow-none",
      },
      size: {
        "2xs": "h-7 px-2 text-[11px]",
        xs: "h-8 px-2.5 text-xs",
        sm: "h-9 px-3.5 text-xs sm:text-sm",
        default: "h-10 px-4 py-2 text-sm",
        lg: "h-11 px-6 text-[15px]",
        "icon-xs": "h-7 w-7 p-0",
        "icon-sm": "h-8 w-8 p-0",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
