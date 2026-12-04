import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getActivityById } from '../data/seedActivities.ts'
import type { Activity, SessionItem, StationLayout } from '../types.ts'
import { setEphemeralOwn } from './ownActivities.ts'
import { markerSketch } from './stationCards.ts'

describe('markerSketch (Slice 72, C1)', () => {
  const eq = [{ pieceId: 'eq-plint', count: 1 }]
  const layout = { v: 1, poses: [] } as unknown as StationLayout
  const base = getActivityById('tech-ljushopp-satsbrada') as Activity
  const own = { ...base, id: 'own-s72', own: true, defaultStationLayout: layout }
  const item = (activityId: string, stationEquipment?: SessionItem['stationEquipment']): SessionItem => ({
    id: 'i0',
    activityId,
    durationMinutes: 5,
    note: '',
    order: 0,
    ...(stationEquipment === undefined ? {} : { stationEquipment }),
  })

  it('unset list with förslag → förslag slots, no layout without admin layout', () => {
    const r = markerSketch(item(base.id))
    assert.deepEqual(r?.slots, base.defaultStationEquipment)
    assert.ok(r?.slots.length)
    assert.equal(r?.layout, undefined)
  })

  it('unset or förslag-equal list with admin layout → layout; own list ≠ förslag → slots, layout undefined', () => {
    setEphemeralOwn([own])
    try {
      assert.equal(markerSketch(item(own.id))?.layout, layout)
      assert.equal(markerSketch(item(own.id, own.defaultStationEquipment))?.layout, layout)
      const mine = markerSketch(item(own.id, eq))
      assert.deepEqual(mine?.slots, eq)
      assert.equal(mine?.layout, undefined)
    } finally {
      setEphemeralOwn([])
    }
  })

  it('empty list, no förslag or unknown activity → undefined', () => {
    assert.equal(markerSketch(item(base.id, [])), undefined)
    assert.equal(markerSketch(item('warm-hall-varv')), undefined)
    assert.equal(markerSketch(item('finns-inte')), undefined)
  })
})
