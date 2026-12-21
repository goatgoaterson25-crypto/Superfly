import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium tracking-wide uppercase transition-[opacity,transform,background-color,border-color,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-live/50 disabled:pointer-events-none disabled:opacity-40 active:not-disabled:scale-[0.96]",
  {
    variants: {
      variant: {
        default: "bg-live text-bg hover:opacity-90",
        outline: "border border-border bg-transparent text-fg hover:border-live/50 hover:text-live",
        ghost: "bg-transparent text-muted hover:text-fg",
        like: "border border-live/40 bg-live/10 text-live hover:border-live",
        danger: "border border-danger/50 bg-danger/10 text-danger",
      },
      size: {
        default: "h-11 px-4 text-xs",
        sm: "h-9 px-3 text-[0.65rem]",
        icon: "size-12 flex-col rounded-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
