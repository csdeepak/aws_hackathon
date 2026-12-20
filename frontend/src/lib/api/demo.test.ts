import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DemoApiClient, SAMPLE_CARDS, SAMPLE_RECIPE_ID } from './demo'

async function run<T>(p: Promise<T>) {
  await vi.runAllTimersAsync()
  return p
}

describe('DemoApiClient', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('never carries an invented amount: only the spoken kilo has a value', () => {
    const withValues = SAMPLE_CARDS.filter((c) => c.quantity?.value != null)
    expect(withValues.map((c) => c.id)).toEqual(['mango'])
    expect(SAMPLE_CARDS.find((c) => c.id === 'taati-bellam')?.quantity?.value).toBeNull()
  })

  it('keeps taati bellam immediately after the chilli', () => {
    const ordered = [...SAMPLE_CARDS].sort((a, b) => a.order - b.order).map((c) => c.id)
    expect(ordered.indexOf('taati-bellam')).toBe(ordered.indexOf('chilli-in') + 1)
  })

  it('answers the chilli question from her words with a citation', async () => {
    const api = new DemoApiClient()
    const r = await run(api.ask(SAMPLE_RECIPE_ID, { question: 'My chilli powder is stronger. What did Dadi say about adjusting it?' }))
    expect(r.grounded).toBe(true)
    expect(r.answer).toMatch(/hotter, use less/)
    expect(r.answer).not.toMatch(/\d+\s*(g|grams|tsp|tbsp)/i)
    expect(r.citations[0].cardId).toBe('chilli')
    // Cites only Dadi's advice (last 5.5 s of I03), not the granddaughter's question.
    expect(r.citations[0].clip).toEqual({ startSec: 9.5, endSec: 15 })
    // BLUEPRINT-v6 budget: up to 16 words in the 8 s reply.
    expect(r.answer.split(/\s+/).length).toBeLessThanOrEqual(16)
  })

  it('says she did not give a jaggery amount', async () => {
    const api = new DemoApiClient()
    const r = await run(api.ask(SAMPLE_RECIPE_ID, { question: 'How much jaggery should I add?' }))
    expect(r.answer).toMatch(/didn’t say how much/)
    expect(r.noAmount).toBe(true)
    expect(r.citations[0].cardId).toBe('taati-bellam')
  })

  it('refuses questions the recording does not cover', async () => {
    const api = new DemoApiClient()
    const r = await run(api.ask(SAMPLE_RECIPE_ID, { question: 'How long do I fry the onions?' }))
    expect(r.refused).toBe(true)
    expect(r.grounded).toBe(false)
    expect(r.citations).toHaveLength(0)
  })

  it('rejects non-media uploads', async () => {
    const api = new DemoApiClient()
    const p = expect(api.createUpload({ filename: 'notes.pdf', contentType: 'application/pdf', sizeBytes: 10 })).rejects.toThrow(/video or audio/)
    await vi.runAllTimersAsync()
    await p
  })

  it('walks a job through every stage to ready and saves the recipe', async () => {
    const api = new DemoApiClient()
    const file = new File([new Uint8Array(4096)], 'dadi.mp4', { type: 'video/mp4' })
    const up = await run(api.createUpload({ filename: file.name, contentType: file.type, sizeBytes: file.size }))
    const progress: number[] = []
    await run(api.putFile(up, file, (p) => progress.push(p.loaded / p.total)))
    expect(progress.at(-1)).toBe(1)
    const job = await run(api.createJob({ uploadId: up.uploadId, title: 'Test recipe' }))
    expect(job.status).not.toBe('ready')
    vi.advanceTimersByTime(10_000)
    const done = await run(api.getJob(job.jobId))
    expect(done.status).toBe('ready')
    expect(done.stages.every((s) => s.status === 'done')).toBe(true)
    const list = await run(api.listRecipes())
    expect(list.some((r) => r.id === done.recipeId && r.title === 'Test recipe')).toBe(true)
  })

  it('throws not_found for unknown recipes', async () => {
    const api = new DemoApiClient()
    const p = expect(api.getRecipe('missing')).rejects.toMatchObject({ status: 404 })
    await vi.runAllTimersAsync()
    await p
  })
})
