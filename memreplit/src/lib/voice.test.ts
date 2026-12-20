import { describe, expect, it } from 'vitest'
import { parseCommand } from './voice'

describe('parseCommand (whole commands only)', () => {
  it.each([
    ['next', 'next'],
    ['Okay, next step.', 'next'],
    ['go back', 'back'],
    ['repeat that', 'repeat'],
    ['malli cheppu', 'repeat'],
    ['check my pan', 'check'],
    ['Amma, like this?', 'check'],
    ['why', 'why'],
    ['how much?', 'howmuch'],
    ['pause', 'pause'],
    ['resume', 'resume'],
    ['aage', 'next'],
    ['start the timer', 'timer'],
    ['Okay, stop the timer.', 'stoptimer'],
  ])('"%s" → %s', (text, cmd) => {
    expect(parseCommand(text)).toBe(cmd)
  })

  it('ignores commands inside other sentences and negations', () => {
    expect(parseCommand("don't go next")).toBeNull()
    expect(parseCommand("don't check")).toBeNull()
    expect(parseCommand('let me check the stove and then we can see')).toBeNull()
    expect(parseCommand('this smells lovely')).toBeNull()
    expect(parseCommand('')).toBeNull()
  })
})
