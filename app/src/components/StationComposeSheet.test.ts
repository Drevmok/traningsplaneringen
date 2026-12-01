import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { getEquipmentPiece } from '../data/equipmentPieces.ts'
import { resetClubEquipmentForTests, setClubEquipmentState } from '../lib/clubEquipmentStore.ts'
import { StationComposeSheet } from './StationComposeSheet.tsx'

const label = getEquipmentPiece('eq-trampett')?.labelSv ?? 'Trampett'
const html = () =>
  renderToStaticMarkup(
    createElement(StationComposeSheet, { activityTitle: 'T', initialSlots: [], onSave: () => {}, onClose: () => {} }),
  )
const ariaOf = (h: string, l: string) => new RegExp(`aria-label="([^"]*${l}[^"]*)"`).exec(h)?.[1]

describe('Slice 71 C1: library button aria', () => {
  afterEach(() => resetClubEquipmentForTests())
  it('missing piece: «Lägg till X. Föreningen saknar X», button still enabled', () => {
    setClubEquipmentState({ filled: true, ids: ['eq-plint'] })
    const h = html()
    assert.equal(ariaOf(h, label), `Lägg till ${label}. Föreningen saknar ${label}`)
    assert.ok(!/<button[^>]*aria-label="Lägg till [^"]*\. Föreningen saknar[^"]*"[^>]*disabled/.test(h))
  })
  it('available piece and not-filled list: only «Lägg till X»', () => {
    setClubEquipmentState({ filled: true, ids: ['eq-plint', 'eq-trampett'] })
    assert.equal(ariaOf(html(), label), `Lägg till ${label}`)
    resetClubEquipmentForTests()
    assert.equal(ariaOf(html(), label), `Lägg till ${label}`)
  })
})
