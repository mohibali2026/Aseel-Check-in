import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-[var(--interactive-primary)] text-[var(--text-on-primary)]",
        secondary:
          "bg-[var(--bg-sunken)] text-[var(--text-secondary)] border border-[var(--border-base)]",
        destructive: "bg-[var(--bg-danger)] text-[var(--text-danger)]",
        outline:
          "bg-transparent border border-[var(--border-base)] text-[var(--text-secondary)]",
        success: "bg-[var(--bg-success)] text-[var(--text-success)]",
        warning: "bg-[var(--bg-warning)] text-[var(--text-warning)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      style={{ padding: "2px 8px", borderRadius: "999px", fontSize: "12px", fontWeight: 500 }}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
