import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ds-btn inline-flex items-center justify-center whitespace-nowrap rounded-button font-medium ring-offset-background transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // 1. Primary Role
        default:
          "ds-btn-primary bg-primary text-primary-foreground shadow-control hover:bg-primary-hover hover:brightness-[1.03] active:scale-[0.98]",
        tonal:
          "bg-primary-soft text-primary-700 dark:text-primary-200 shadow-none hover:bg-primary-200/80 dark:hover:bg-primary-800/80 active:scale-[0.98]",
        "outline-primary":
          "ds-btn-outline border-solid border-[length:var(--button-border-width)] border-primary/50 bg-transparent text-primary-600 dark:text-primary-300 shadow-control hover:bg-primary-soft/55 active:scale-[0.98]",
        "ghost-primary":
          "bg-transparent text-primary-600 dark:text-primary-300 shadow-none hover:bg-primary-soft/60 active:scale-[0.98]",
        link:
          "bg-transparent text-primary-600 dark:text-primary-300 underline-offset-4 hover:underline shadow-none px-1",

        // 2. Secondary Role
        secondary:
          "ds-btn-secondary bg-secondary text-secondary-foreground shadow-control hover:bg-secondary-hover hover:brightness-[1.03] active:scale-[0.98]",
        soft:
          "bg-secondary-soft text-secondary-800 dark:text-secondary-200 shadow-none hover:bg-secondary-200/80 dark:hover:bg-secondary-800/80 active:scale-[0.98]",
        "outline-secondary":
          "ds-btn-outline border-solid border-[length:var(--button-border-width)] border-secondary/50 bg-transparent text-secondary-700 dark:text-secondary-300 shadow-control hover:bg-secondary-soft/55 active:scale-[0.98]",
        "ghost-secondary":
          "bg-transparent text-secondary-700 dark:text-secondary-300 shadow-none hover:bg-secondary-soft/60 active:scale-[0.98]",
        "link-secondary":
          "bg-transparent text-secondary-700 dark:text-secondary-300 underline-offset-4 hover:underline shadow-none px-1",

        // 3. Tertiary Role
        tertiary:
          "ds-btn-tertiary bg-tertiary text-tertiary-foreground shadow-control hover:bg-tertiary-hover hover:brightness-[1.03] active:scale-[0.98]",
        "tertiary-soft":
          "bg-tertiary-soft text-tertiary-800 dark:text-tertiary-200 shadow-none hover:bg-tertiary-200/80 dark:hover:bg-tertiary-800/80 active:scale-[0.98]",
        "outline-tertiary":
          "ds-btn-outline border-solid border-[length:var(--button-border-width)] border-tertiary/50 bg-transparent text-tertiary-700 dark:text-tertiary-300 shadow-control hover:bg-tertiary-soft/55 active:scale-[0.98]",
        "ghost-tertiary":
          "bg-transparent text-tertiary-700 dark:text-tertiary-300 shadow-none hover:bg-tertiary-soft/60 active:scale-[0.98]",
        "link-tertiary":
          "bg-transparent text-tertiary-700 dark:text-tertiary-300 underline-offset-4 hover:underline shadow-none px-1",

        // 4. Neutral Role
        surface:
          "ds-btn-surface bg-accent text-accent-foreground shadow-control hover:bg-neutral-200 dark:hover:bg-neutral-700 active:scale-[0.98]",
        subtle:
          "bg-muted text-foreground shadow-none hover:bg-accent active:scale-[0.98]",
        outline:
          "ds-btn-outline border-solid border-[length:var(--button-border-width)] border-neutral-200 dark:border-neutral-800 bg-transparent text-foreground shadow-none hover:bg-muted active:scale-[0.98]",
        ghost:
          "bg-transparent text-foreground shadow-none hover:bg-muted active:scale-[0.98]",
        "link-neutral":
          "bg-transparent text-foreground underline-offset-4 hover:underline shadow-none px-1",
        elevated:
          "ds-surface bg-card text-foreground border-solid border-[length:var(--button-border-width)] border-border/50 shadow-raised hover:bg-muted active:scale-[0.98]",

        // 5. Destructive Role
        destructive:
          "ds-btn-destructive bg-destructive text-destructive-foreground shadow-control hover:opacity-90 active:scale-[0.98]",
        "destructive-soft":
          "bg-red-500/15 dark:bg-red-500/20 text-red-700 dark:text-red-300 shadow-none hover:bg-red-500/25 active:scale-[0.98]",
        "destructive-outline":
          "ds-btn-outline border-solid border-[length:var(--button-border-width)] border-red-500/50 bg-transparent text-red-600 dark:text-red-400 shadow-control hover:bg-red-500/10 active:scale-[0.98]",
        "destructive-ghost":
          "bg-transparent text-red-600 dark:text-red-400 shadow-none hover:bg-red-500/10 active:scale-[0.98]",
        "link-destructive":
          "bg-transparent text-red-600 dark:text-red-400 underline-offset-4 hover:underline shadow-none px-1",

        // 6. Gradient & Glass Variants
        gradient:
          "ds-btn-explicit-gradient bg-primary text-white shadow-control hover:brightness-105 active:scale-[0.98]",
        "ghost-gradient":
          "ds-btn-explicit-ghost-gradient bg-transparent shadow-none hover:bg-primary-soft/40 active:scale-[0.98]",
        aurora:
          "ds-btn-explicit-aurora bg-primary text-white shadow-control hover:brightness-105 active:scale-[0.98]",
        beam:
          "ds-btn-explicit-beam shadow-control hover:brightness-105 active:scale-[0.98]",
        shimmer:
          "ds-btn-explicit-shimmer shadow-control hover:brightness-105 active:scale-[0.98]",
        glossy:
          "ds-btn-explicit-glossy bg-primary text-primary-foreground shadow-control hover:brightness-105 active:scale-[0.98]",
        glass:
          "ds-btn-explicit-glass hover:brightness-105 active:scale-[0.98]",

        // Legacy alias
        filled:
          "bg-primary-600 text-white shadow-control hover:bg-primary-700 dark:bg-primary-400 dark:text-neutral-950",
      },
      size: {
        xs: "h-7 px-2.5 text-xs gap-1.5",
        sm: "ds-btn-sm h-8 px-3 text-xs gap-1.5",
        default: "ds-btn-density h-9 px-3.5 text-[13px] gap-2",
        lg: "ds-btn-lg h-10 px-5 text-sm gap-2",
        "icon-xs": "h-7 w-7 p-0",
        "icon-sm": "ds-btn-sm h-8 w-8 p-0",
        icon: "ds-btn-icon h-9 w-9 p-0",
        "icon-lg": "ds-btn-lg h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export type SimulatedControlState =
  | "default"
  | "hover"
  | "pressed"
  | "focus"
  | "loading"
  | "disabled";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  simulatedState?: SimulatedControlState;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      simulatedState = "default",
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    const isDisabled =
      disabled || simulatedState === "disabled" || simulatedState === "loading";

    const stateClasses =
      simulatedState === "hover"
        ? "brightness-95 dark:brightness-110 ring-1 ring-foreground/10"
        : simulatedState === "pressed"
        ? "scale-[0.97] brightness-90 dark:brightness-95"
        : simulatedState === "focus"
        ? "ring-2 ring-ring ring-offset-2 ring-offset-background"
        : "";

    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size }),
          stateClasses,
          className
        )}
        ref={ref}
        disabled={isDisabled}
        aria-busy={simulatedState === "loading" || undefined}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
