import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-[6px] border border-[var(--border-base)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] outline-none transition-[border-color,box-shadow] duration-[120ms] ease-in-out",
        "placeholder:text-[var(--text-tertiary)]",
        "focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--border-focus)]/20",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--bg-sunken)]",
        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
        className
      )}
      {...props}
    />
  )
}

export { Input }
