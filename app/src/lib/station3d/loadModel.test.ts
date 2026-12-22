import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadModel } from './loadModel.ts'

describe('loadModel cache recovery (Slice 79)', () => {
  it('does not permanently cache a failed fetch (null), so a later call retries', async () => {
    const origFetch = globalThis.fetch
    let calls = 0
    globalThis.fetch = (async () => {
      calls++
      if (calls === 1) throw new Error('offline')
      // Return 404 on second call too (no real GLB parse needed to prove retry happened)
      return new Response('missing', { status: 404 })
    }) as typeof fetch
    try {
      const url = 'https://example.test/models/eq-retry-test.glb?v=79'
      const first = await loadModel(url)
      assert.equal(first, null)
      assert.equal(calls, 1)
      const second = await loadModel(url)
      assert.equal(second, null)
      assert.equal(calls, 2, 'second call must retry fetch instead of returning cached null')
    } finally {
      globalThis.fetch = origFetch
    }
  })
})
