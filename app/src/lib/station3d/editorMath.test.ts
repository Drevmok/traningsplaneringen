import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { MAX_LAYERS } from '../../data/stationLayout.ts'
import type { StationPose } from '../../types.ts'
import {
  HISTORY_LIMIT,
  liftPose,
  nudgePose,
  popHistory,
  pushHistory,
  rotatePose,
  SNAP_STEP,
  worldToPose,
} from './editorMath.ts'
import { layoutToPlacements, SCALE_X, SCALE_Z } from './placement.ts'

describe('editorMath (Slice 78)', () => {
  it('worldToPose is the inverse of layoutToPlacements and clamps/snaps cleanly', () => {
    const slots = [{ pieceId: 'eq-plint', count: 1 }]
    const layout = { v: 1 as const, poses: [{ pieceId: 'eq-plint', x: 0.24, z: 0.66, yaw: 0 }] }
    const [p] = layoutToPlacements(layout, slots)
    assert.deepEqual(worldToPose(p.x, p.z, true), { x: 0.24, z: 0.66 })

    // Clamping outside [0, 1]
    assert.deepEqual(worldToPose(-SCALE_X * 2, SCALE_Z * 2, true), { x: 0, z: 0 })
    assert.deepEqual(worldToPose(SCALE_X * 2, -SCALE_Z * 2, true), { x: 1, z: 1 })

    // Unsnapped vs snapped
    const raw = worldToPose(0.05, -0.05, false)
    assert.equal(raw.x, 0.505)
    assert.equal(raw.z, 0.017)
    const snapped = worldToPose(0.05, -0.05, true)
    assert.equal(snapped.x, 0.5)
    assert.equal(snapped.z, SNAP_STEP)
  })

  it('rotatePose turns 45° per step and returns to 0 after 8 steps', () => {
    let pose: StationPose = { pieceId: 'eq-plint', x: 0.5, z: 0.5, yaw: 0 }
    for (let i = 0; i < 8; i++) pose = rotatePose(pose)
    assert.equal(pose.yaw, 0)
    const one = rotatePose({ pieceId: 'eq-plint', x: 0.5, z: 0.5, yaw: 0 })
    assert.ok(Math.abs(one.yaw - Math.PI / 4) < 1e-9)
  })

  it('liftPose clamps 0..MAX_LAYERS and omits y at 0', () => {
    const base: StationPose = { pieceId: 'eq-madrass', x: 0.5, z: 0.5, yaw: 0 }
    const up1 = liftPose(base, 1)
    assert.equal(up1.y, 1 / MAX_LAYERS)
    const back0 = liftPose(up1, -1)
    assert.equal('y' in back0, false)
    assert.equal('y' in liftPose(base, -1), false)

    let top = base
    for (let i = 0; i < MAX_LAYERS + 3; i++) top = liftPose(top, 1)
    assert.equal(top.y, 1)
  })

  it('nudgePose moves in SNAP_STEP increments and clamps to [0, 1]', () => {
    const base: StationPose = { pieceId: 'eq-kon', x: 0.5, z: 0.5, yaw: 0 }
    assert.deepEqual(nudgePose(base, 1, -1), { pieceId: 'eq-kon', x: 0.52, z: 0.48, yaw: 0 })
    assert.deepEqual(nudgePose({ ...base, x: 0, z: 1 }, -1, 1), { pieceId: 'eq-kon', x: 0, z: 1, yaw: 0 })
  })

  it('pushHistory / popHistory maintain LIFO order and respect HISTORY_LIMIT', () => {
    let stack: number[] = []
    for (let i = 1; i <= HISTORY_LIMIT + 5; i++) stack = pushHistory(stack, i)
    assert.equal(stack.length, HISTORY_LIMIT)
    assert.equal(stack[0], 6)
    const p1 = popHistory(stack)
    assert.equal(p1.item, HISTORY_LIMIT + 5)
    assert.equal(p1.rest.length, HISTORY_LIMIT - 1)
    assert.deepEqual(popHistory([]), { item: undefined, rest: [] })
  })
})
