import type { Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const MAX_BYTES = 250 * 1024
const TIMEOUT_MS = 10_000
const cache = new Map<string, Promise<Object3D | null>>()

/**
 * Slice 74/79 — fetch + GLTFLoader.parse, never GLTFLoader.load: on Pages a missing file is 404.html (HTML).
 * Any failure (status, text/html, > 250 KB, no glTF magic, parse error, 10 s timeout) → null (grey box).
 * Only successful loads stay cached so transient network failures recover on retry.
 */
export function loadModel(url: string): Promise<Object3D | null> {
  let p = cache.get(url)
  if (!p) {
    p = fetchModel(url).then((m) => {
      if (!m) cache.delete(url)
      return m
    })
    cache.set(url, p)
  }
  return p
}

async function fetchModel(url: string): Promise<Object3D | null> {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, { signal: ctl.signal })
    if (!res.ok || (res.headers.get('content-type') ?? '').includes('text/html')) return null
    const buf = await res.arrayBuffer()
    if (buf.byteLength > MAX_BYTES || buf.byteLength < 12) return null
    if (new TextDecoder().decode(new Uint8Array(buf, 0, 4)) !== 'glTF') return null
    const gltf = await new GLTFLoader().parseAsync(buf, '')
    return gltf.scene
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
