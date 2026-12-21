import { MAX_LAYERS, normalizeYaw } from '../../data/stationLayout'
import type { StationPose } from '../../types'
import { SCALE_X, SCALE_Z } from './placement'

/** Slice 78 (C1) — soft grid snap in pose space (≈ 18 cm in X, 6 cm in Z). */
export const SNAP_STEP = 0.02
export const HISTORY_LIMIT = 30

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const round3 = (n: number) => Math.round(n * 1000) / 1000 || 0

function snap01(n: number, snap: boolean): number {
  const c = clamp01(n)
  return snap ? round3(clamp01(Math.round(c / SNAP_STEP) * SNAP_STEP)) : round3(c)
}

/** Inverse of layoutToPlacements: world metres (floor y = 0) → pose x, z ∈ [0, 1]. */
export function worldToPose(worldX: number, worldZ: number, snap = true): { x: number; z: number } {
  const rawX = worldX / SCALE_X + 0.5
  const rawZ = -worldZ / SCALE_Z
  return { x: snap01(rawX, snap), z: snap01(rawZ, snap) }
}

/** Turn a pose by stepRad (default 45°), wrapped to [-π, π]. */
export function rotatePose(pose: StationPose, stepRad = Math.PI / 4): StationPose {
  const yaw = normalizeYaw(pose.yaw + stepRad)
  return { ...pose, yaw: Math.abs(yaw) < 1e-9 ? 0 : yaw }
}

/** Raise or lower a pose by 1 layer (1/8), clamped 0..MAX_LAYERS; y omitted at 0. */
export function liftPose(pose: StationPose, delta: 1 | -1): StationPose {
  const cur = Math.round((pose.y ?? 0) * MAX_LAYERS)
  const next = Math.min(MAX_LAYERS, Math.max(0, cur + delta))
  if (next === 0) {
    const { y: _drop, ...rest } = pose
    return rest
  }
  return { ...pose, y: next / MAX_LAYERS }
}

/** Keyboard nudge in steps of SNAP_STEP, clamped to [0, 1]. */
export function nudgePose(pose: StationPose, dx: number, dz: number): StationPose {
  return {
    ...pose,
    x: snap01(pose.x + dx * SNAP_STEP, true),
    z: snap01(pose.z + dz * SNAP_STEP, true),
  }
}

/** Push a snapshot onto an undo stack capped at max items (default 30). */
export function pushHistory<T>(stack: readonly T[], item: T, max = HISTORY_LIMIT): T[] {
  const next = [...stack, item]
  return next.length > max ? next.slice(next.length - max) : next
}

/** Pop the latest snapshot from an undo stack. */
export function popHistory<T>(stack: readonly T[]): { item: T | undefined; rest: T[] } {
  if (stack.length === 0) return { item: undefined, rest: [] }
  return { item: stack[stack.length - 1], rest: stack.slice(0, -1) }
}
