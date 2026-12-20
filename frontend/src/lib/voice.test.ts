import { describe, expect, it } from 'vitest'
import { parseCommand } from './voice'

describe('parseCommand', () => {
  it.each([
    ['next', 'next'],
    ['okay next step', 'next'],
    ['go back', 'back'],
    ['repeat that', 'repeat'],
    ['malli cheppu', 'repeat'],
    ['check my pan', 'check'],
    ['play clip', 'play'],
    ['stop', 'stop'],
    ['aage', 'next'],
  ])('"%s" → %s', (text, cmd) => {
    expect(parseCommand(text)).toBe(cmd)
  })

  it('ignores ordinary speech', () => {
    expect(parseCommand('this smells lovely')).toBeNull()
    expect(parseCommand('')).toBeNull()
    expect(parseCommand('look at that')).toBeNull()
  })

  it('ignores negated commands', () => {
    expect(parseCommand("don't check")).toBeNull()
    expect(parseCommand('no next')).toBeNull()
    expect(parseCommand('check vaddu')).toBeNull()
  })

  it('ignores command words buried in a long sentence', () => {
    expect(parseCommand('let me check the stove and then we can see')).toBeNull()
    expect(parseCommand('I will tell you what comes next after lunch')).toBeNull()
  })
})
