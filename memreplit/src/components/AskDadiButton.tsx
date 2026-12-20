import { MessageCircle } from 'lucide-react'
import type { Card } from '../lib/api/types'
import { askDadiMessage, needsAsking, whatsappLink } from '../lib/askDadi'

/** Opens WhatsApp with a ready question for her about this card. Hidden when nothing is unclear. */
export function AskDadiButton({ card, recipe, cook, className = '' }: { card: Card; recipe: string; cook?: string; className?: string }) {
  if (!needsAsking(card)) return null
  const who = cook?.trim() || 'Dadi'
  return (
    <a
      href={whatsappLink(askDadiMessage(card, recipe, cook))}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn btn-ghost !border-[#25D366]/50 text-[#0b7a3b] hover:!bg-[#25D366]/10 ${className}`}
      aria-label={`Ask ${who} about ${card.title} on WhatsApp (opens WhatsApp)`}
    >
      <MessageCircle size={16} aria-hidden /> Ask {who} on WhatsApp
    </a>
  )
}
