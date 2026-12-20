import { describe, expect, it } from 'vitest'
import type { Card } from './api/types'
import { addTime, fmtLeft, leftMs, pauseTimer, resumeTimer, startTimer, stepFor, suggestSec } from './herTimer'

const card = (durationSec?: number) => ({ id: 'c', order: 1, kind: 'step', title: 'Roast', body: '', herTime: durationSec == null ? undefined : { startSec: 0, durationSec } }) as Card

describe('timer from her time', () => {
  it('starts from her time, rounded to 5 s and at least 10 s', () => {
    expect(suggestSec(card(17))).toBe(15)
    expect(suggestSec(card(18))).toBe(20)
    expect(suggestSec(card(4))).toBe(10)
    expect(suggestSec(card(312))).toBe(310)
    expect(suggestSec(card())).toBeNull()
  })

  it('steps by 5, 15 or 30 seconds as the time grows', () => {
    expect([stepFor(20), stepFor(90), stepFor(600)]).toEqual([5, 15, 30])
  })

  it('counts down on the wall clock and keeps the time left while paused', () => {
    const t = startTimer('c', 20, 1000)
    expect(leftMs(t, 6000)).toBe(15000)
    const p = pauseTimer(t, 6000)
    expect(leftMs(p, 60000)).toBe(15000)
    expect(leftMs(resumeTimer(p, 60000), 65000)).toBe(10000)
  })

  it('adds 30 s, also after the end, and re-arms the alert', () => {
    const t = { ...startTimer('c', 20, 0), fired: true }
    const more = addTime(t, 30, 25000) // 5 s over
    expect(leftMs(more, 25000)).toBe(30000)
    expect(more.fired).toBe(false)
    expect(more.totalSec).toBe(50)
  })

  it('shows time left, then time over', () => {
    expect(fmtLeft(65000)).toBe('1:05')
    expect(fmtLeft(400)).toBe('0:01')
    expect(fmtLeft(-7200)).toBe('+0:07')
  })
})
