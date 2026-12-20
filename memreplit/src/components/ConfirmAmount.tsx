import { Check, Loader2, Pencil, Plus, Undo2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { Card, Quantity } from '../lib/api/types'
import { amountAction, cleanAmount, familyAmount } from '../lib/confirmAmount'

export type SaveAmount = (card: Card, quantity: Quantity | undefined) => Promise<void>

/**
 * Tap to confirm: one tap turns an estimate into a family-confirmed amount, and an unmeasured
 * step gets a small box for the amount she gave (say, in her WhatsApp reply). Saved to the recipe
 * straight away, with a few seconds to undo a mistaken tap.
 */
export function ConfirmAmount({ card, onSave, className = '' }: { card: Card; onSave: SaveAmount; className?: string }) {
  const action = amountAction(card)
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [undo, setUndo] = useState<{ prev: Quantity | undefined } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const inputId = useId()

  useEffect(() => {
    if (!undo) return
    const t = window.setTimeout(() => setUndo(null), 8000)
    return () => window.clearTimeout(t)
  }, [undo])
  useEffect(() => {
    if (editing) input.current?.focus()
  }, [editing])

  const save = async (next: Quantity | undefined, keepUndo = true) => {
    const prev = card.quantity
    setBusy(true)
    setError(null)
    try {
      await onSave(card, next)
      setEditing(false)
      setUndo(keepUndo ? { prev } : null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That didn’t save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const submit = () => {
    const value = cleanAmount(text)
    if (!value) return setError('Type the amount she gave, like “2 spoons”.')
    void save(familyAmount(value))
  }

  if (undo)
    return (
      <span className={`inline-flex items-center gap-2 text-sm ${className}`} role="status">
        <span className="font-semibold text-success">
          <Check size={14} className="-mt-0.5 mr-1 inline" aria-hidden />
          Saved to the recipe
        </span>
        <button className="btn btn-ghost !min-h-9 !px-3 text-sm" disabled={busy} onClick={() => void save(undo.prev, false)}>
          <Undo2 size={14} aria-hidden /> Undo
        </button>
      </span>
    )

  if (!action) return null

  if (editing)
    return (
      <form
        className={`flex w-full flex-wrap items-center gap-2 ${className}`}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Amount for {card.title}, as she told you
        </label>
        <input
          id={inputId}
          ref={input}
          value={text}
          maxLength={40}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
          placeholder="e.g. 2 spoons, a handful"
          className="min-h-9 min-w-0 flex-1 rounded-xl border border-line-strong bg-bg/60 px-3 text-sm outline-none focus:border-accent"
        />
        <button type="submit" className="btn btn-primary !min-h-9 !px-3 text-sm" disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Check size={14} aria-hidden />} Save
        </button>
        <button type="button" className="btn btn-ghost !min-h-9 !px-3 text-sm" disabled={busy} onClick={() => setEditing(false)}>
          Cancel
        </button>
        {error && (
          <span role="alert" className="w-full text-sm text-danger">
            {error}
          </span>
        )}
      </form>
    )

  const startEdit = () => {
    setText(card.quantity?.value ?? '')
    setError(null)
    setEditing(true)
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      {action === 'confirm' && (
        <>
          <button
            className="btn !min-h-9 !px-3 text-sm !border-success/50 text-success hover:!bg-success/10"
            disabled={busy}
            onClick={() => void save({ ...familyAmount(card.quantity!.value!), unit: card.quantity!.unit ?? undefined } as Quantity)}
            aria-label={`Confirm ${card.quantity!.value} for ${card.title}`}
          >
            {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Check size={14} aria-hidden />} Tap to confirm
          </button>
          <button className="btn btn-ghost !min-h-9 !px-3 text-sm" disabled={busy} onClick={startEdit} aria-label={`Correct the amount for ${card.title}`}>
            <Pencil size={14} aria-hidden /> Fix
          </button>
        </>
      )}
      {action === 'add' && (
        <button className="btn btn-ghost !min-h-9 !px-3 text-sm" disabled={busy} onClick={startEdit} aria-label={`Add her amount for ${card.title}`}>
          <Plus size={14} aria-hidden /> Add her amount
        </button>
      )}
      {action === 'change' && (
        <button className="btn btn-ghost !min-h-9 !px-2.5 text-xs" disabled={busy} onClick={startEdit} aria-label={`Change the amount for ${card.title}`}>
          <Pencil size={12} aria-hidden /> Change
        </button>
      )}
      {error && (
        <span role="alert" className="w-full text-sm text-danger">
          {error}
        </span>
      )}
    </span>
  )
}
