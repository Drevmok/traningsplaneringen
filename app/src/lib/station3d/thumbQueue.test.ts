import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createThumbQueue } from './thumbQueue.ts'

const tick = () => new Promise<void>((r) => setTimeout(r, 0))

describe('thumbQueue (Slice 77)', () => {
  it('renders one at a time, in request order, each id once; cache hits are not re-rendered; release when dry', async () => {
    const log: string[] = []
    let live = 0
    let maxLive = 0
    let released = 0
    const q = createThumbQueue(
      async (id) => {
        live++
        maxLive = Math.max(maxLive, live)
        log.push(id)
        await tick()
        live--
        return id === 'eq-plint' ? null : `blob:${id}`
      },
      () => released++,
    )
    const got: (string | null)[] = []
    q.request('eq-bom', (u) => got.push(u))
    q.request('eq-plint', (u) => got.push(u))
    q.request('eq-bom', (u) => got.push(u))
    q.request('eq-trampett', (u) => got.push(u))
    for (let i = 0; i < 20; i++) await tick()
    assert.deepEqual(log, ['eq-bom', 'eq-plint', 'eq-trampett'])
    assert.equal(maxLive, 1)
    assert.deepEqual(got, ['blob:eq-bom', 'blob:eq-bom', null, 'blob:eq-trampett'])
    assert.equal(released, 1)
    let hit: string | null = null
    q.request('eq-bom', (u) => (hit = u))
    assert.equal(hit, 'blob:eq-bom')
    for (let i = 0; i < 5; i++) await tick()
    assert.deepEqual(log, ['eq-bom', 'eq-plint', 'eq-trampett'])
  })

  it('cancel drops a job that has not started', async () => {
    const log: string[] = []
    const q = createThumbQueue(async (id) => {
      log.push(id)
      await tick()
      return `blob:${id}`
    }, () => {})
    q.request('eq-bom', () => {})
    const cancel = q.request('eq-plint', () => {})
    cancel()
    for (let i = 0; i < 10; i++) await tick()
    assert.deepEqual(log, ['eq-bom'])
  })

  it('Slice 79: pause immediately releases and stops new jobs; resume drains queued jobs', async () => {
    const log: string[] = []
    let released = 0
    let paused = false
    const q = createThumbQueue(
      async (id) => {
        if (paused) return null
        log.push(id)
        await tick()
        return paused ? null : `blob:${id}`
      },
      () => released++,
    )
    const got: (string | null)[] = []
    paused = true
    q.pause()
    assert.equal(released, 1)
    q.request('eq-bom', (u) => got.push(u))
    q.request('eq-plint', (u) => got.push(u))
    for (let i = 0; i < 6; i++) await tick()
    assert.deepEqual(log, [])
    assert.deepEqual(got, [])

    paused = false
    q.resume()
    for (let i = 0; i < 15; i++) await tick()
    assert.deepEqual(log, ['eq-bom', 'eq-plint'])
    assert.deepEqual(got, ['blob:eq-bom', 'blob:eq-plint'])
    assert.ok(released >= 2)
  })
})
