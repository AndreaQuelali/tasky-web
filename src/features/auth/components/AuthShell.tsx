import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-sidebar px-6 py-12">
      <div className="flex flex-col items-center gap-3.5">
        <span className="grid size-11 place-items-center rounded-xl bg-accent">
          <Check className="size-6 text-accent-fg" strokeWidth={3} aria-hidden />
        </span>
        <span className="text-[13px] font-semibold tracking-[0.14em] text-fg-muted">TASKY</span>
      </div>
      <div className="flex w-full max-w-[340px] flex-col gap-4">{children}</div>
    </div>
  )
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
      {message}
    </p>
  )
}
