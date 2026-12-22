import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { HALL_PRESETS } from '../../data/hallPresets.ts'
import {
  HALL_D,
  HALL_PAD_X,
  HALL_PAD_Y,
  HALL_W,
  hallWorldToNorm,
  normToHallWorld,
  parsePlanPoly,
  planRectToWorld,
} from './hall3dMath.ts'

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≉ ${b}`)

describe('hall3dMath (Slice 79)', () => {
  it('keeps exact 16:10 hall floor proportions', () => {
    near(HALL_W / HALL_D, 16 / 10)
  })

  it('round-trips normToHallWorld <-> hallWorldToNorm inside bounds', () => {
    for (const [x, y] of [
      [0.5, 0.5],
      [0.2, 0.3],
      [0.82, 0.74],
      [HALL_PAD_X, HALL_PAD_Y],
      [1 - HALL_PAD_X, 1 - HALL_PAD_Y],
    ]) {
      const w = normToHallWorld(x, y)
      const back = hallWorldToNorm(w.x, w.z)
      near(back.x, x)
      near(back.y, y)
    }
    const center = normToHallWorld(0.5, 0.5)
    near(center.x, 0)
    near(center.z, 0)
  })

  it('clamps out-of-bounds world points to hall padding', () => {
    const lo = hallWorldToNorm(-100, -100)
    near(lo.x, HALL_PAD_X)
    near(lo.y, HALL_PAD_Y)
    const hi = hallWorldToNorm(100, 100)
    near(hi.x, 1 - HALL_PAD_X)
    near(hi.y, 1 - HALL_PAD_Y)
  })

  it('maps both club presets (forening-bla and forening-vit) plan shapes cleanly', () => {
    for (const id of ['forening-bla', 'forening-vit'] as const) {
      const preset = HALL_PRESETS[id]
      assert.ok(preset.plan && preset.plan.length > 0, id)
      for (const s of preset.plan) {
        if (s.kind === 'poly') {
          const pts = parsePlanPoly(s.d ?? '')
          assert.ok(pts.length >= 6, 'Grophallen pit polygon has >= 6 vertices')
          for (const p of pts) {
            assert.ok(Math.abs(p.x) <= HALL_W / 2 + 1e-6)
            assert.ok(Math.abs(p.z) <= HALL_D / 2 + 1e-6)
          }
        } else {
          const r = planRectToWorld(s)
          assert.ok(r.w > 0 && r.d > 0)
          assert.ok(Math.abs(r.cx) <= HALL_W / 2 + 1e-6)
          assert.ok(Math.abs(r.cz) <= HALL_D / 2 + 1e-6)
        }
      }
    }
  })
})
