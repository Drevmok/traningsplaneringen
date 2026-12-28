import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { BLOCK_BUDGETS, BLOCK_LABELS, BLOCK_ORDER, UI } from '../data/blockMeta.ts'
import { aggregateStationEquipment } from '../data/equipmentPieces.ts'
import { listSessionItems } from './hall.ts'
import type { Session, SessionBlock } from '../types.ts'
import { decodeShare, encodeShare, sessionToShare, shareToSession } from './sharePass.ts'
import { SharePass } from '../components/SharePass.tsx'
import { HallBoard } from '../components/HallBoard.tsx'
import { ForradslistaSheet } from '../components/ForradslistaSheet.tsx'
import { defaultCoachTips } from './coachTips.ts'

// Minimal in-memory localStorage so guest reads (coach tips) work under bun.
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

function sharedSession(withEquipment = true): Session {
  const blocks: SessionBlock[] = BLOCK_ORDER.map((type) => ({
    id: `block-${type}`,
    type,
    title: BLOCK_LABELS[type],
    durationMinutes: BLOCK_BUDGETS[type],
    coachNote: '',
    items:
      type === 'techniques'
        ? [
            {
              id: 'item-a',
              activityId: 'tech-ljushopp-satsbrada',
              durationMinutes: 6,
              note: '',
              order: 0,
              ...(withEquipment ? { stationEquipment: [{ pieceId: 'eq-trampett', count: 1 }] } : {}),
            },
            {
              id: 'item-b',
              activityId: 'tech-handstaende-falla-rygg',
              durationMinutes: 6,
              note: '',
              order: 1,
              ...(withEquipment ? { stationEquipment: [{ pieceId: 'eq-plint', count: 2 }] } : {}),
            },
          ]
        : [],
  }))
  return {
    id: 'session-test',
    title: 'Torsdag',
    totalMinutes: 12,
    notes: '',
    blocks,
    hallTemplateId: 'forening-vit',
    hallPlacements: [
      { sessionItemId: 'item-a', x: 0.3, y: 0.4 },
      { sessionItemId: 'item-b', x: 0.6, y: 0.6 },
    ],
    hallShowFlow: true,
  }
}

describe('Slice 80 — Delat pass keeps hall data for Golvklart and Förrådslista', () => {
  it('encoded #dela= link keeps hallPlacements and stationEquipment', async () => {
    const before = sharedSession()
    const rowsBefore = aggregateStationEquipment(listSessionItems(before))
    assert.ok(rowsBefore.length >= 2)
    const token = await encodeShare(before)
    const back = await decodeShare(token)
    assert.ok(back)
    assert.deepEqual(back!.hallPlacements, before.hallPlacements)
    assert.equal(back!.hallTemplateId, 'forening-vit')
    assert.deepEqual(aggregateStationEquipment(listSessionItems(back!)), rowsBefore)
    const teknik = back!.blocks.find((b) => b.type === 'techniques')!
    assert.deepEqual(
      teknik.items.map((i) => i.stationEquipment),
      [
        [{ pieceId: 'eq-trampett', count: 1 }],
        [{ pieceId: 'eq-plint', count: 2 }],
      ],
    )
  })

  it('shareToSession keeps placements for a pass without saved redskap', () => {
    const back = shareToSession(sessionToShare(sharedSession(false)))
    assert.equal(back.hallPlacements?.length, 2)
    assert.deepEqual(aggregateStationEquipment(listSessionItems(back)), [])
  })
})

describe('Slice 80 — Delat pass buttons (A1) and read-only views (D1)', () => {
  const noop = () => {}

  it('SharePass shows Golvklart and Förrådslista after «Skriv ut passet» and before «Till planeringen»', () => {
    const html = renderToStaticMarkup(
      createElement(SharePass, { session: shareToSession(sessionToShare(sharedSession())), onSave: noop, onRun: noop }),
    )
    const labels = [...html.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1])
    const iPrint = labels.indexOf(UI.exportPrintPass)
    const iFloor = labels.indexOf(UI.hallFloorReady)
    const iForrad = labels.indexOf(UI.forradslistaOpen)
    const iExit = labels.indexOf(UI.shareExit)
    assert.ok(iPrint >= 0 && iFloor === iPrint + 1, labels.join(' | '))
    assert.equal(iForrad, iFloor + 1)
    assert.equal(iExit, iForrad + 1)
    assert.match(html, /class="btn-primary"[^>]*>Kör passet</)
    assert.equal(writes.length, 0)
  })

  it('guest Golvklart renders floor mode with «Bygg hallen» and no draft writes', () => {
    writes.length = 0
    const html = renderToStaticMarkup(
      createElement(HallBoard, {
        session: shareToSession(sessionToShare(sharedSession())),
        sharedGuest: true,
        initialFloor: true,
        onChange: noop,
        onBack: noop,
        tips: defaultCoachTips(),
        onDismissTip: noop,
      }),
    )
    assert.ok(html.includes('hall-board--floor'))
    assert.ok(html.includes(UI.hallExitFloor))
    assert.ok(html.includes(UI.buildHall))
    assert.ok(html.includes(UI.forradslistaOpen))
    assert.equal(html.includes('Station3DSheet'), false)
    assert.equal(writes.length, 0)
  })

  it('guest Golvklart on an empty shared pass shows the empty hall, not the Hallöversikt empty screen', () => {
    const empty: Session = { ...sharedSession(false), blocks: BLOCK_ORDER.map((type) => ({
      id: `block-${type}`, type, title: BLOCK_LABELS[type], durationMinutes: BLOCK_BUDGETS[type], coachNote: '', items: [],
    })), hallPlacements: [] }
    const html = renderToStaticMarkup(
      createElement(HallBoard, {
        session: shareToSession(sessionToShare(empty)),
        sharedGuest: true,
        initialFloor: true,
        onChange: noop,
        onBack: noop,
        tips: defaultCoachTips(),
        onDismissTip: noop,
      }),
    )
    assert.ok(html.includes('hall-board--floor'))
    assert.equal(html.includes(UI.hallEmptyPass), false)
  })

  it('normal HallBoard without sharedGuest still shows the empty-pass screen', () => {
    const empty: Session = { ...sharedSession(false), blocks: BLOCK_ORDER.map((type) => ({
      id: `block-${type}`, type, title: BLOCK_LABELS[type], durationMinutes: BLOCK_BUDGETS[type], coachNote: '', items: [],
    })), hallPlacements: [] }
    const html = renderToStaticMarkup(
      createElement(HallBoard, { session: empty, onChange: noop, onBack: noop, tips: defaultCoachTips(), onDismissTip: noop }),
    )
    assert.ok(html.includes(UI.hallEmptyPass))
  })

  it('readOnly Förrådslista empty state has no edit hint and no «Använd alla förslag»', () => {
    const ro = renderToStaticMarkup(
      createElement(ForradslistaSheet, { rows: [], eligibleSuggestedCount: 3, readOnly: true, onClose: noop, onPointAtApplyAll: noop }),
    )
    assert.ok(ro.includes(UI.forradslistaEmpty))
    assert.equal(ro.includes('Redigera redskap'), false)
    assert.equal(ro.includes(UI.forradslistaPointApplyAll), false)
    const normal = renderToStaticMarkup(
      createElement(ForradslistaSheet, { rows: [], eligibleSuggestedCount: 3, onClose: noop, onPointAtApplyAll: noop }),
    )
    assert.ok(normal.includes(UI.forradslistaPointApplyAll))
    const normalHint = renderToStaticMarkup(
      createElement(ForradslistaSheet, { rows: [], eligibleSuggestedCount: 0, onClose: noop, onPointAtApplyAll: noop }),
    )
    assert.ok(normalHint.includes('Redigera redskap'))
  })
})
