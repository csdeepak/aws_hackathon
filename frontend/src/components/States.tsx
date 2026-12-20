import { AlertTriangle, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { ApiError } from '../lib/api/types'

export function ErrorState({ error, onRetry, title = 'That didn’t load' }: { error: Error; onRetry?: () => void; title?: string }) {
  const rid = error instanceof ApiError ? error.requestId : undefined
  return (
    <div role="alert" className="card-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
      <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle size={22} aria-hidden />
      </div>
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-ink-muted">{error.message}</p>
      {rid && <p className="mt-2 font-mono text-xs text-ink-muted">Request ID {rid}</p>}
      {onRetry && (
        <button className="btn btn-ghost mt-6" onClick={onRetry}>
          <RotateCcw size={16} aria-hidden /> Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card-surface grain relative mx-auto max-w-xl overflow-hidden rounded-3xl p-10 text-center">
      {icon && <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-surface-2 text-accent">{icon}</div>}
      <h2 className="text-3xl">{title}</h2>
      {children && <div className="mt-3 text-ink-muted">{children}</div>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="card-surface rounded-3xl p-6" aria-hidden>
      <div className="skeleton h-4 w-24" />
      <div className="skeleton mt-4 h-7 w-2/3" />
      <div className="skeleton mt-3 h-4 w-full" />
      <div className="skeleton mt-2 h-4 w-5/6" />
    </div>
  )
}
