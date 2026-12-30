import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { BLOCK_BUDGETS, BLOCK_LABELS, BLOCK_ORDER, SLICE_NUMBER, UI } from '../data/blockMeta.ts'
import { getActivityById } from '../data/seedActivities.ts'
import type { Session, SessionBlock, SessionItem } from '../types.ts'
import { decodeShare, encodeShare, shareToSession, sessionToShare } from './sharePass.ts'
import { placeableItems } from './hall.ts'
import { easierOf, swapSessionActivity } from './variantLinks.ts'
import { SharePass } from '../components/SharePass.tsx'

const store = new Map<string, string>()
const writes: string[] = []
;(globalThis as { localStorage?: unknown }).localStorage ??= {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => {
    writes.push(k)
    store.set(k, String(v))
  },
  removeItem: (k: string) => {
    writes.push(k)
    store.delete(k)
  },
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size
  },
}

function makeSession(tech: { id: string; activityId: string; stationEquipment?: { pieceId: string; count: number }[] }[]): Session {
  const blocks: SessionBlock[] = BLOCK_ORDER.map((type) => ({
    id: `block-${type}`,
    type,
    title: BLOCK_LABELS[type],
    durationMinutes: BLOCK_BUDGETS[type],
    coachNote: '',
    items:
      type === 'techniques'
        ? tech.map((t, i): SessionItem => ({ id: t.id, activityId: t.activityId, durationMinutes: 6, note: '', order: i, ...(t.stationEquipment ? { stationEquipment: t.stationEquipment } : {}) }))
        : [],
  }))
  return {
    id: 'shared',
    title: 'Tisdag',
    totalMinutes: tech.length * 6,
    notes: '',
    blocks,
    hallTemplateId: 'forening-vit',
    hallPlacements: tech.map((t, i) => ({ sessionItemId: t.id, x: 0.2 + i * 0.2, y: 0.5 })),
    hallShowFlow: true,
  }
}

const experienced = () =>
  makeSession([
    { id: 'item-r', activityId: 'tech-rondat-flickis', stationEquipment: [{ pieceId: 'eq-plint', count: 1 }] },
    { id: 'item-n', activityId: 'tech-handstaende-falla-rygg' },
    { id: 'item-s', activityId: 'tech-salto-fran-hojd' },
  ])

const render = (s: Session) =>
  renderToStaticMarkup(createElement(SharePass, { session: s, onSave: () => {}, onRun: () => {} }))

describe('Slice 81 — Erfaren-varning på Delat pass (A1)', () => {
  it('seed: Rondat–flickis and Salto från höjd are Erfaren and have an easier variant', () => {
    for (const id of ['tech-rondat-flickis', 'tech-salto-fran-hojd']) {
      const a = getActivityById(id)
      assert.equal(a?.experiencedCoachOnly, true, id)
      assert.ok(a && easierOf(a, getActivityById), id)
    }
  })

  it('shared link keeps experiencedCoachOnly, and the block sits before the button row with two rows and two Lättare', async () => {
    const token = await encodeShare(experienced())
    const back = await decodeShare(token)
    assert.ok(back)
    const html = render(back!)
    const block = html.indexOf('class="share-experienced')
    const actions = html.indexOf('class="share-actions')
    assert.ok(block > 0 && actions > block, `block=${block} actions=${actions}`)
    const section = html.slice(block, actions)
    assert.ok(section.includes(UI.experiencedCoach))
    assert.equal((section.match(/<li>/g) ?? []).length, 2)
    assert.equal((section.match(/<button/g) ?? []).length, 2)
    assert.ok(section.includes('1. Rondat–flickis'))
    assert.ok(section.includes('3. Salto från höjd'))
    assert.equal(section.includes('Handstående'), false)
  })

  it('pass without Erfaren station renders no block', () => {
    const html = render(makeSession([{ id: 'item-n', activityId: 'tech-handstaende-falla-rygg' }]))
    assert.equal(html.includes('share-experienced'), false)
  })

  it('rendering writes nothing to localStorage', () => {
    writes.length = 0
    render(shareToSession(sessionToShare(experienced())))
    assert.equal(writes.length, 0)
  })
})

describe('Slice 81 — Lättare byter bara activityId (B1)', () => {
  it('swap changes only activityId on the chosen row; minutes, redskap and hallPlacements stay', () => {
    const before = experienced()
    const a = getActivityById('tech-rondat-flickis')!
    const easier = easierOf(a, getActivityById)!
    const after = swapSessionActivity(before, 'item-r', easier.id)
    const items = (s: Session) => s.blocks.flatMap((b) => b.items)
    const b0 = items(before)
    const b1 = items(after)
    assert.equal(b1.length, b0.length)
    for (let i = 0; i < b0.length; i++) {
      if (b0[i].id === 'item-r') {
        assert.equal(b1[i].activityId, easier.id)
        assert.deepEqual({ ...b1[i], activityId: '' }, { ...b0[i], activityId: '' })
      } else {
        assert.deepEqual(b1[i], b0[i])
      }
    }
    assert.deepEqual(after.hallPlacements, before.hallPlacements)
    assert.equal(after.totalMinutes, before.totalMinutes)
    const rows = placeableItems(after).filter((it) => getActivityById(it.activityId)?.experiencedCoachOnly)
    assert.deepEqual(rows.map((r) => r.id), ['item-s'])
    // original untouched
    assert.equal(items(before)[0].activityId, 'tech-rondat-flickis')
  })

  it('after both swaps no Erfaren station remains, so the block disappears', () => {
    let s = experienced()
    for (const [itemId, actId] of [['item-r', 'tech-rondat-flickis'], ['item-s', 'tech-salto-fran-hojd']]) {
      s = swapSessionActivity(s, itemId, easierOf(getActivityById(actId)!, getActivityById)!.id)
    }
    assert.equal(render(s).includes('share-experienced'), false)
  })

  it('SLICE_NUMBER is 81', () => {
    assert.equal(SLICE_NUMBER, '81')
  })
})
