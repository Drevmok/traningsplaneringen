import { defaultLayoutFrom, sanitizeStationLayout } from '../../data/stationLayout'
import type { StationEquipmentSlot, StationLayout } from '../../types'
import { pieceSize } from './placeholders'

export interface Placement {
  pieceId: string
  x: number
  y: number
  z: number
  rotY: number
}

/** Sketch → metres (HANDOFF §2): 608 sketch units ≈ 9.1 m (1 unit ≈ 1.5 cm); depth 0–1 ≈ 3 m; one layer (1/8) ≈ 0.25 m. */
export const SCALE_X = 9.1
export const SCALE_Z = 3
export const LAYER_M = 0.25
export const ROW_GAP = 0.3

/** Model +Z points along scene +X at yaw 0 (the sketch row, left → right); positive yaw turns clockwise seen from above. */
const rotOf = (yaw: number) => Math.PI / 2 - yaw

/**
 * Slice 74 (C1) — a saved layout (valid for these slots) → its poses in metres; no layout → the defaultLayoutFrom
 * order in one row along X, 0.3 m apart, centred on 0. `surface` is ignored in the pilot. No approach mats.
 */
export function layoutToPlacements(
  layout: StationLayout | undefined,
  slots: readonly StationEquipmentSlot[],
): Placement[] {
  const saved = sanitizeStationLayout(layout, slots)
  if (saved) {
    return saved.poses.map((p) => ({
      pieceId: p.pieceId,
      x: (p.x - 0.5) * SCALE_X,
      y: (p.y ?? 0) * 8 * LAYER_M,
      z: -p.z * SCALE_Z,
      rotY: rotOf(p.yaw),
    }))
  }
  const ids = defaultLayoutFrom(slots).poses.map((p) => p.pieceId)
  const lengths = ids.map((id) => pieceSize(id)[2])
  let x = -(lengths.reduce((a, b) => a + b, 0) + ROW_GAP * Math.max(0, ids.length - 1)) / 2
  return ids.map((pieceId, i) => {
    const cx = x + lengths[i] / 2
    x += lengths[i] + ROW_GAP
    return { pieceId, x: cx, y: 0, z: 0, rotY: rotOf(0) }
  })
}
