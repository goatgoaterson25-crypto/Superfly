import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-xs border px-1.5 py-0.5 text-[0.58rem] font-semibold tracking-wider uppercase",
  {
    variants: {
      tone: {
        live: "border-live text-live bg-bg",
        tor: "border-tor text-tor bg-bg",
        dim: "border-border text-subtle bg-bg",
        danger: "border-danger text-danger bg-bg",
        sand: "border-sand/40 text-sand bg-bg",
      },
    },
    defaultVariants: { tone: "live" },
  },
);

export function Badge({
  className,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
