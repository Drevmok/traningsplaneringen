/** Slice 79 (D1/E1) — coordinates visible 3D views with the hidden thumbnail context so at most 1 WebGL context lives at a time. */
interface ThumbControl {
  pause(): void
  resume(): void
}

let activeViews = 0
let thumbControl: ThumbControl | null = null

export function registerThumbControl(ctrl: ThumbControl) {
  thumbControl = ctrl
}

export function hasVisible3dView(): boolean {
  return activeViews > 0
}

export function enterVisible3dView() {
  activeViews += 1
  thumbControl?.pause()
}

export function leaveVisible3dView() {
  activeViews = Math.max(0, activeViews - 1)
  if (activeViews === 0) thumbControl?.resume()
}
