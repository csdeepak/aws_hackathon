import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SAMPLE_CARDS } from '../lib/api/demo'
import { QCard } from './QCard'

describe('QCard', () => {
  it('shows a confirmed spoken quantity', () => {
    render(<QCard card={SAMPLE_CARDS[0]} index={0} />)
    expect(screen.getByText('1 kg')).toBeInTheDocument()
    expect(screen.getByText(/Confirmed/)).toBeInTheDocument()
  })

  it('marks a missing amount as not specified and plays her clip', async () => {
    const onPlay = vi.fn()
    const chilli = SAMPLE_CARDS.find((c) => c.id === 'chilli')!
    render(<QCard card={chilli} index={2} onPlay={onPlay} />)
    expect(screen.getByText(/Not specified/)).toBeInTheDocument()
    screen.getByRole('button', { name: /Play her words for Red chilli powder/ }).click()
    expect(onPlay).toHaveBeenCalledWith({ startSec: 7, endSec: 15 }, 'chilli')
  })

  it('renders Telugu titles with a Telugu lang tag', () => {
    const card = SAMPLE_CARDS.find((c) => c.id === 'taati-bellam')!
    const { container } = render(<QCard card={card} index={4} />)
    expect(container.querySelector('[lang="te"]')?.textContent).toBe('తాటి బెల్లం')
  })
})
