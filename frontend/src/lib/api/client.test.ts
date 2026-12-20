import { describe, expect, it } from 'vitest'
import { isStorageUrl } from './client'

describe('isStorageUrl', () => {
  it('accepts https and local http only', () => {
    expect(isStorageUrl('https://bucket.s3.ap-south-1.amazonaws.com/k?X-Amz=1')).toBe(true)
    expect(isStorageUrl('http://localhost:3001/_upload/x')).toBe(true)
    expect(isStorageUrl('http://evil.example.com/x')).toBe(false)
    expect(isStorageUrl('')).toBe(false)
    expect(isStorageUrl('/relative/path')).toBe(false)
  })
})
