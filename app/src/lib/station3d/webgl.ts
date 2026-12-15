/* Slice 77: own module so Redigera redskap can ask without pulling pilot.ts into a shared chunk (Rolldown). */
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
