import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap select-none cursor-pointer rounded-[6px] text-sm transition-all duration-150 ease-[ease] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--interactive-primary)] text-[var(--text-on-primary)] hover:bg-[var(--interactive-primary-hover)]",
        outline:
          "border border-[var(--border-base)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--interactive-ghost-hover)]",
        ghost:
          "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--interactive-ghost-hover)] hover:text-[var(--text-primary)]",
        destructive:
          "bg-[var(--interactive-danger)] text-white hover:bg-[var(--interactive-danger-hover)]",
        secondary:
          "bg-[var(--bg-sunken)] text-[var(--text-primary)] hover:bg-[var(--border-base)]",
        link: "bg-transparent text-[var(--text-link)] hover:underline underline-offset-4",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 px-3",
        lg: "h-10 px-5",
        icon: "size-8",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
