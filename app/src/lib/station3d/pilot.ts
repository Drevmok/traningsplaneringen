import type { StationEquipmentSlot } from '../../types'
import { isKnownPieceId } from '../../data/equipmentPieces'

/** Slice 74/75 — every known redskap in EQUIPMENT_PIECES has a Modellmakarn .glb (Slice 75: all 15). Lives in the entry; the rest of station3d is in the lazy chunk. */
export function hasModelGlb(pieceId: string): boolean {
  return isKnownPieceId(pieceId)
}

export function hasPilotPiece(slots: readonly StationEquipmentSlot[]): boolean {
  return slots.some((s) => s.count > 0 && hasModelGlb(s.pieceId))
}

/** Slice 76 (A1/B1): the embedded 3D box replaces the sketch except in Golvklart, with a known redskap and WebGL. */
export function showInline3d(floor: boolean, slots: readonly StationEquipmentSlot[], webgl: boolean): boolean {
  return !floor && webgl && hasPilotPiece(slots)
}
