/** Slice 74 — `base` = import.meta.env.BASE_URL (ends with /); `v` = SLICE_NUMBER busts the Pages cache. */
export function modelUrl(id: string, base: string, v: string): string {
  return `${base}models/${id}.glb?v=${v}`
}
