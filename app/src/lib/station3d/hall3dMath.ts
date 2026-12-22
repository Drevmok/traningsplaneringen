/** Slice 79 (C1) — pure coordinate & floor-plan math for Hall3DView (16:10 schematic hall, 0 SQL). */
export const HALL_W = 24
export const HALL_D = 15
export const HALL_PAD_X = 0.04
export const HALL_PAD_Y = 0.06
export const HALL_STATION_SCALE = 0.55

export function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo
  return Math.min(hi, Math.max(lo, v))
}

/** Normalized hall placement (0..1, 0..1) → 3D world floor point (x, z) centered at (0, 0). */
export function normToHallWorld(x: number, y: number): { x: number; z: number } {
  return {
    x: (x - 0.5) * HALL_W,
    z: (y - 0.5) * HALL_D,
  }
}

/** 3D world floor point (x, z) → clamped normalized hall placement (0..1, 0..1). */
export function hallWorldToNorm(worldX: number, worldZ: number): { x: number; y: number } {
  return {
    x: clamp(worldX / HALL_W + 0.5, HALL_PAD_X, 1 - HALL_PAD_X),
    y: clamp(worldZ / HALL_D + 0.5, HALL_PAD_Y, 1 - HALL_PAD_Y),
  }
}

/** Normalized preset.plan rectangle → world center & dimensions. */
export function planRectToWorld(shape: { x: number; y: number; w: number; h: number }): {
  cx: number
  cz: number
  w: number
  d: number
} {
  const w = shape.w * HALL_W
  const d = shape.h * HALL_D
  const cx = (shape.x + shape.w / 2 - 0.5) * HALL_W
  const cz = (shape.y + shape.h / 2 - 0.5) * HALL_D
  return { cx, cz, w, d }
}

/** Parse SVG path commands (M, L, H, V, Z) in 0..100 viewBox space into world (x, z) polygon vertices. */
export function parsePlanPoly(d: string): Array<{ x: number; z: number }> {
  const tokens = d.match(/[MLHVZmlhvz]|-?\d+(?:\.\d+)?/g)
  if (!tokens) return []
  const pts: Array<{ x: number; z: number }> = []
  let i = 0
  let cx = 0
  let cy = 0
  let cmd = ''
  const push = (nx: number, ny: number) => {
    pts.push(normToHallWorld(nx / 100, ny / 100))
  }
  while (i < tokens.length) {
    const t = tokens[i]
    if (/^[MLHVZmlhvz]$/.test(t)) {
      cmd = t
      i++
      if (cmd === 'Z' || cmd === 'z') continue
    }
    if (cmd === 'M' || cmd === 'L') {
      cx = Number(tokens[i++])
      cy = Number(tokens[i++])
      push(cx, cy)
      if (cmd === 'M') cmd = 'L'
    } else if (cmd === 'H') {
      cx = Number(tokens[i++])
      push(cx, cy)
    } else if (cmd === 'V') {
      cy = Number(tokens[i++])
      push(cx, cy)
    } else {
      i++
    }
  }
  return pts
}
