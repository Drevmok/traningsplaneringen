/* Slice 77/79: own module so entry can ask without pulling pilot.ts into a shared chunk. Memoise true only so transient context loss never sticks. */
let gl = false

export function webglAvailable(): boolean {
  if (gl) return true
  try {
    const c = document.createElement('canvas')
    const ctx = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null
    gl = !!ctx
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    gl = false
  }
  return gl
}
