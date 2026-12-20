import { describe, expect, it } from 'vitest'
import type { Card } from './api/types'
import { senseCues, senseLine } from './senses'

const card = (extra: Partial<Card>) => ({ id: 'c', order: 1, kind: 'step', title: 'Roast', body: '', ...extra }) as Card

describe('smell and sound cues', () => {
  it('splits one sign into the senses she used', () => {
    const c = card({ andaaz: { cue: 'Ready when it crackles and the smell comes.', from: 'said', words: 'చిటపట ... వాసన వస్తుంది', wordsMeaning: 'It crackles and the smell comes.' } })
    const cues = senseCues(c)
    expect(cues.map((x) => x.sense)).toEqual(['smell', 'sound'])
    expect(cues.find((x) => x.sense === 'sound')?.text).toBe('it crackles')
    expect(cues.find((x) => x.sense === 'smell')?.text).toBe('the smell comes')
  })

  it('reads a colour change in her words as a look she described', () => {
    const cues = senseCues(card({ andaaz: { cue: 'Add it after the colour changes.', from: 'said', wordsMeaning: 'Add it after the colour changes.' } }))
    expect(cues).toEqual([{ sense: 'look', text: 'Add it after the colour changes', from: 'said' }])
  })

  it('finds a smell said only in Telugu, credited to her translated sign', () => {
    const cues = senseCues(card({ andaaz: { cue: 'Ready when lightly roasted.', from: 'said', words: 'దోరగా వేయించుకోండి ఇగిన స్మెల్ రావాలి', wordsMeaning: 'Fry it lightly.' } }))
    expect(cues.map((x) => x.sense)).toContain('smell')
    expect(cues.find((x) => x.sense === 'smell')?.text).toBe('Fry it lightly')
  })

  it('never claims a smell or sound from the video alone', () => {
    const cues = senseCues(card({ andaaz: { cue: 'tiny mustard-yellow grains', from: 'seen' } }))
    expect(cues).toEqual([{ sense: 'look', text: 'tiny mustard-yellow grains', from: 'seen' }])
    expect(senseLine(cues)).toBe('')
  })

  it('does not read "hotter chilli powder" as a hot pan, but as taste', () => {
    const cues = senseCues(card({ kind: 'condition', body: 'If the red chilli powder is hotter, use less.' }))
    expect(cues.map((x) => x.sense)).toEqual(['taste'])
  })

  it('says the cues in cook-along order', () => {
    const c = card({ andaaz: { cue: 'It crackles and the smell comes.', from: 'said' } })
    expect(senseLine(senseCues(c))).toBe('Smell for: the smell comes. Listen for: it crackles.')
  })
})
