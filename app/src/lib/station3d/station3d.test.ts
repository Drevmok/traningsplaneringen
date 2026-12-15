import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { StationLayout } from '../../types.ts'
import { modelUrl } from './modelUrl.ts'
import { EQUIPMENT_PIECES } from '../../data/equipmentPieces.ts'
import { hasModelGlb, hasPilotPiece, showInline3d } from './pilot.ts'
import { pieceSize } from './placeholders.ts'
import { layoutToPlacements, ROW_GAP } from './placement.ts'

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≉ ${b}`)

describe('station3d (Slice 77)', () => {
  it('(a) modelUrl with /traningsplaneringen/ and /', () => {
    assert.equal(modelUrl('eq-plint', '/traningsplaneringen/', '77'), '/traningsplaneringen/models/eq-plint.glb?v=77')
    assert.equal(modelUrl('eq-madrass', '/', '77'), '/models/eq-madrass.glb?v=77')
  })

  it('(b) Slice 76: all 15 known redskap have a .glb; unknown ids do not; count 0 or empty → no button', () => {
    assert.equal(EQUIPMENT_PIECES.length, 15)
    for (const { id } of EQUIPMENT_PIECES) {
      assert.equal(hasModelGlb(id), true, id)
      assert.equal(hasPilotPiece([{ pieceId: id, count: 1 }]), true, id)
    }
    assert.equal(hasModelGlb('eq-okand'), false)
    assert.equal(hasPilotPiece([{ pieceId: 'eq-trampett', count: 1 }, { pieceId: 'eq-landningsmatta', count: 2 }]), true)
    assert.equal(hasPilotPiece([{ pieceId: 'eq-okand', count: 1 }]), false)
    assert.equal(hasPilotPiece([]), false)
    assert.equal(hasPilotPiece([{ pieceId: 'eq-plint', count: 0 }]), false)
  })

  it('(g) Slice 76: showInline3d — floor, no WebGL, empty/count 0, unknown id → false; a known redskap → true', () => {
    const one = [{ pieceId: 'eq-bom', count: 1 }]
    assert.equal(showInline3d(false, one, true), true)
    assert.equal(showInline3d(true, one, true), false)
    assert.equal(showInline3d(false, one, false), false)
    assert.equal(showInline3d(false, [], true), false)
    assert.equal(showInline3d(false, [{ pieceId: 'eq-bom', count: 0 }], true), false)
    assert.equal(showInline3d(false, [{ pieceId: 'eq-okand', count: 1 }], true), false)
    assert.equal(showInline3d(false, [{ pieceId: 'eq-okand', count: 1 }, { pieceId: 'eq-kon', count: 2 }], true), true)
  })

  it('(c) no layout → one row along X, 0.3 m apart, centred on 0, defaultLayoutFrom order, no approach mats', () => {
    const slots = [{ pieceId: 'eq-plint', count: 1 }, { pieceId: 'eq-satsbrada', count: 1 }]
    const p = layoutToPlacements(undefined, slots)
    assert.deepEqual(p.map((q) => q.pieceId), ['eq-satsbrada', 'eq-plint'])
    const [a, b] = p
    const la = pieceSize('eq-satsbrada')[2]
    const lb = pieceSize('eq-plint')[2]
    near(b.x - lb / 2 - (a.x + la / 2), ROW_GAP)
    near(a.x - la / 2, -(b.x + lb / 2))
    for (const q of p) {
      assert.equal(q.y, 0)
      assert.equal(q.z, 0)
      near(q.rotY, Math.PI / 2)
    }
  })

  it('(d) saved layout → x, z, y, rotY by the formulas', () => {
    const slots = [{ pieceId: 'eq-kilmatta', count: 1 }, { pieceId: 'eq-plint', count: 1 }]
    const layout: StationLayout = { v: 1, poses: [{ pieceId: 'eq-kilmatta', x: 0.25, z: 0.5, yaw: Math.PI / 2 }, { pieceId: 'eq-plint', x: 0.75, z: 0, yaw: 0, y: 0.25 }] }
    const [k, pl] = layoutToPlacements(layout, slots)
    near(k.x, -0.25 * 9.1)
    near(k.z, -1.5)
    near(k.y, 0)
    near(k.rotY, 0)
    near(pl.x, 0.25 * 9.1)
    near(pl.y, 0.5)
    near(pl.rotY, Math.PI / 2)
  })

  it('(e) duplicates give count instances (row and saved layout)', () => {
    const slots = [{ pieceId: 'eq-madrass', count: 3 }]
    assert.equal(layoutToPlacements(undefined, slots).length, 3)
    const layout: StationLayout = { v: 1, poses: [0.2, 0.5, 0.8].map((x) => ({ pieceId: 'eq-madrass', x, z: 0.5, yaw: 0 })) }
    assert.deepEqual(layoutToPlacements(layout, slots).map((p) => p.x.toFixed(2)), ['-2.73', '0.00', '2.73'])
  })

  it('(f) surface is ignored; a layout that does not match the list → the row', () => {
    const slots = [{ pieceId: 'eq-plint', count: 1 }]
    const poses = [{ pieceId: 'eq-plint', x: 0.5, z: 0.5, yaw: 0 }]
    assert.deepEqual(layoutToPlacements({ v: 1, poses, surface: { w: 2, h: 2 } }, slots), layoutToPlacements({ v: 1, poses }, slots))
    const wrong: StationLayout = { v: 1, poses: [{ pieceId: 'eq-madrass', x: 0.1, z: 0.1, yaw: 1 }] }
    assert.deepEqual(layoutToPlacements(wrong, slots), layoutToPlacements(undefined, slots))
  })
})
