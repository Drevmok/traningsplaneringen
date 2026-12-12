import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { BLOCK_BUDGETS, BLOCK_LABELS, BLOCK_ORDER, stationEquipmentLabelText } from '../data/blockMeta.ts'
import { aggregateStationEquipment } from '../data/equipmentPieces.ts'
import type { Session, SessionItem } from '../types.ts'
import { listSessionItems } from './hall.ts'
import { handoverCard } from './handoverCard.ts'

const tech = (id: string, activityId: string, order: number, stationEquipment?: SessionItem['stationEquipment']): SessionItem => ({
  id,
  activityId,
  durationMinutes: 6,
  note: '',
  order,
  ...(stationEquipment === undefined ? {} : { stationEquipment }),
})

function session(techniques: SessionItem[], notes = '', hallTemplateId = 'forening-bla'): Session {
  return {
    id: 's73',
    title: 'Torsdag',
    totalMinutes: 60,
    notes,
    hallTemplateId,
    hallPlacements: [],
    hallShowFlow: false,
    blocks: BLOCK_ORDER.map((type) => ({
      id: `block-${type}`,
      type,
      title: BLOCK_LABELS[type],
      durationMinutes: BLOCK_BUDGETS[type],
      coachNote: '',
      items:
        type === 'techniques'
          ? techniques
          : type === 'gathering'
            ? [{ id: 'g', activityId: 'gather-narvaro', durationMinutes: 3, note: '', order: 0 }]
            : [],
    })),
  } as Session
}

describe('handoverCard (Slice 73)', () => {
  it('(a) no Teknik and no note → null (C1)', () => {
    assert.equal(handoverCard(session([])), null)
  })

  it('(b) only a note → card with note, 0 stations', () => {
    const c = handoverCard(session([], 'Nyckeln finns hos vaktmästaren'))
    assert.equal(c?.note, 'Nyckeln finns hos vaktmästaren')
    assert.equal(c?.stations, 0)
    assert.equal(c?.minutes, 60)
    assert.equal(c?.hall, 'Gymmix – Stora hallen')
  })

  it('(c) saved lists → gear as Förrådslista', () => {
    const s = session([
      tech('a', 'tech-ljushopp-satsbrada', 0, [{ pieceId: 'eq-plint', count: 1 }]),
      tech('b', 'tech-handstaende-falla-rygg', 1, [{ pieceId: 'eq-plint', count: 1 }]),
    ])
    const rows = aggregateStationEquipment(listSessionItems(s))
    assert.ok(rows.length > 0)
    const c = handoverCard(s)
    assert.equal(c?.gear, rows.map((r) => stationEquipmentLabelText(r.labelSv, r.count)).join(' · '))
    assert.equal(c?.gear, '2× Plint')
    assert.equal(c?.stations, 2)
  })

  it('(d) only unset förslag → no gear (B1)', () => {
    const c = handoverCard(session([tech('a', 'tech-ljushopp-satsbrada', 0)]))
    assert.equal(c?.gear, undefined)
    assert.equal(c?.stations, 1)
  })

  it('(e) Erfaren station → title in experienced, in pass order', () => {
    const c = handoverCard(
      session([
        tech('a', 'tech-salto-fran-hojd', 0),
        tech('b', 'tech-ljushopp-satsbrada', 1),
        tech('c', 'tech-rondat-flickis', 2),
      ]),
    )
    assert.deepEqual(c?.experienced, ['Salto från höjd', 'Rondat–flickis'])
    assert.deepEqual(handoverCard(session([tech('b', 'tech-ljushopp-satsbrada', 0)]))?.experienced, [])
  })

  it('(f) whitespace-only note → no note', () => {
    assert.equal(handoverCard(session([], '   \n ')), null)
    assert.equal(handoverCard(session([tech('a', 'tech-ljushopp-satsbrada', 0)], '   '))?.note, undefined)
  })

  it('(g) Grophallen → hall label', () => {
    assert.equal(handoverCard(session([tech('a', 'tech-ljushopp-satsbrada', 0)], '', 'forening-vit'))?.hall, 'Gymmix – Grophallen')
  })
})
