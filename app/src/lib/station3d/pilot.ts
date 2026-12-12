import type { StationEquipmentSlot } from '../../types'

/** Slice 74 (D1) — redskap with a Modellmakarn .glb. Lives in the entry; the rest of station3d is in the lazy chunk. */
export const PILOT_GLB: readonly string[] = ['eq-kilmatta', 'eq-madrass', 'eq-satsbrada', 'eq-plint']

export function hasPilotPiece(slots: readonly StationEquipmentSlot[]): boolean {
  return slots.some((s) => s.count > 0 && PILOT_GLB.includes(s.pieceId))
}

let gl: boolean | undefined

/** E1: one test context, memoised, released at once. */
export function webglAvailable(): boolean {
  if (gl === undefined) {
    try {
      const c = document.createElement('canvas')
      const ctx = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null
      gl = !!ctx
      ctx?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      gl = false
    }
  }
  return gl
}
