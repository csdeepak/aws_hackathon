import '@testing-library/jest-dom/vitest'

// jsdom lacks these browser APIs that motion's viewport animations use.
class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
// @ts-expect-error test shim
globalThis.IntersectionObserver ??= IO
window.matchMedia ??= ((q: string) => ({
  matches: false,
  media: q,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

// jsdom has no object URLs.
URL.createObjectURL = () => 'blob:test'
URL.revokeObjectURL = () => undefined
