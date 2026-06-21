"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import { XIcon } from "lucide-react"

interface DialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

function Dialog({ open, onOpenChange, children }: DialogProps) {
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onOpenChange?.(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

  if (!open) return null
  return <>{children}</>
}

function DialogTrigger({ children, onClick, ...props }: React.ComponentProps<"button">) {
  return <button onClick={onClick} {...props}>{children}</button>
}

function DialogPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  if (!mounted) return null
  return createPortal(children, document.body)
}

function DialogClose({ children, onClick, className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center rounded-[6px]",
        "text-[var(--text-tertiary)] transition-colors",
        "hover:bg-[var(--interactive-ghost-hover)] hover:text-[var(--text-primary)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function DialogOverlay({ onClick, className }: { onClick?: () => void; className?: string }) {
  return (
    <div
      className={cn("fixed inset-0 z-50", className)}
      style={{ background: 'rgba(0,0,0,0.55)' }}
      onClick={onClick}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  onClose,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
  onClose?: () => void
}) {
  return (
    <DialogPortal>
      <DialogOverlay onClick={onClose} />
      <div
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2",
          "rounded-[16px] p-6 text-[var(--text-primary)] outline-none sm:max-w-[480px]",
          "bg-[var(--bg-elevated)] border border-[var(--border-base)]",
          "shadow-[0_8px_32px_rgba(0,0,0,0.14),0_2px_8px_rgba(0,0,0,0.08)]",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <button
            onClick={onClose}
            className={cn(
              "absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-[6px]",
              "text-[var(--text-tertiary)] transition-colors",
              "hover:bg-[var(--interactive-ghost-hover)] hover:text-[var(--text-primary)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
            )}
          >
            <XIcon size={16} strokeWidth={1.5} />
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1 mb-4", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("mt-6 flex items-center gap-2 justify-end", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="dialog-title"
      className={cn("text-[17px] font-semibold text-[var(--text-primary)] tracking-[-0.01em]", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="dialog-description"
      className={cn("text-[13px] text-[var(--text-tertiary)]", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
