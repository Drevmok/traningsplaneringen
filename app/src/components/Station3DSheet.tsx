import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import {
  BoxGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { UI } from '../data/blockMeta'
import { getEquipmentPiece } from '../data/equipmentPieces'
import { useBodyScrollLock } from '../lib/bodyScrollLock'
import { loadModel } from '../lib/station3d/loadModel'
import { modelUrl } from '../lib/station3d/modelUrl'
import { hasModelGlb } from '../lib/station3d/pilot'
import { layoutToPlacements } from '../lib/station3d/placement'
import { PLACEHOLDER_COLOR, pieceSize } from '../lib/station3d/placeholders'
import { createThumbQueue } from '../lib/station3d/thumbQueue'
import type { StationEquipmentSlot, StationLayout } from '../types'

type Phase = 'loading' | 'ready' | 'failed'
type Variant = 'inline' | 'full'

interface ViewerProps {
  slots: readonly StationEquipmentSlot[]
  layout: StationLayout | undefined
  v: string
  variant: Variant
  resetRef: MutableRefObject<() => void>
  hidden: boolean
  className: string
  ariaLabel: string
  onReady: (boxes: string[]) => void
  onFailed: () => void
}

/**
 * Slice 74/76 — the scene, shared by the embedded box (`inline`: yaw only, fixed tilt, no zoom, touch-action pan-y)
 * and the sheet (`full`: free tilt and zoom). One WebGL context per mount; the cleanup releases it (E1).
 */
function StationViewer({ slots, layout, v, variant, resetRef, hidden, className, ariaLabel, onReady, onFailed }: ViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cb = useRef({ onReady, onFailed })
  useEffect(() => {
    cb.current = { onReady, onFailed }
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const inline = variant === 'inline'
    let alive = true
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
    } catch {
      cb.current.onFailed()
      return
    }
    const owned: (BufferGeometry | Material)[] = []
    const scene = new Scene()
    scene.background = new Color('#f5f5f4')
    scene.add(new HemisphereLight('#ffffff', '#b8b4ad', 2.2))
    const sun = new DirectionalLight('#ffffff', 1.6)
    sun.position.set(3, 6, 4)
    scene.add(sun)
    const camera = new PerspectiveCamera(40, 1, 0.05, 200)
    const controls = new OrbitControls(camera, canvas)
    controls.enablePan = false
    const el = (35 * Math.PI) / 180
    if (inline) {
      // The constructor sets inline touch-action: none, which beats any CSS: sideways swipes rotate, vertical ones scroll the sheet.
      canvas.style.touchAction = 'pan-y'
      controls.enableZoom = false
      controls.minPolarAngle = controls.maxPolarAngle = Math.PI / 2 - el
    } else {
      controls.maxPolarAngle = Math.PI / 2 - 0.05
    }
    const render = () => renderer.render(scene, camera)
    controls.addEventListener('change', render)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    const resize = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      render()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const lost = (e: Event) => {
      e.preventDefault()
      if (alive) cb.current.onFailed()
    }
    canvas.addEventListener('webglcontextlost', lost)

    /** Grey box (or the floor) with its origin on the floor, like the .glb contract. */
    const box = (x: number, y: number, z: number, color: string) => {
      const g = new BoxGeometry(x, y, z).translate(0, y / 2, 0)
      const m = new MeshStandardMaterial({ color, roughness: 0.85 })
      owned.push(g, m)
      return new Mesh(g, m)
    }

    const placements = layoutToPlacements(layout, slots)
    const pilotIds = [...new Set(placements.map((p) => p.pieceId).filter((id) => hasModelGlb(id)))]
    void Promise.all(
      pilotIds.map((id) => loadModel(modelUrl(id, import.meta.env.BASE_URL, v)).then((m) => [id, m] as const)),
    ).then((loaded) => {
      if (!alive) return
      const models = new Map<string, Object3D | null>(loaded)
      if (pilotIds.length > 0 && pilotIds.every((id) => !models.get(id))) {
        cb.current.onFailed()
        return
      }
      const asBox = new Set<string>()
      let minX = Infinity
      let maxX = -Infinity
      let minZ = Infinity
      let maxZ = -Infinity
      let maxY = 0
      for (const p of placements) {
        const [sx, sy, sz] = pieceSize(p.pieceId)
        const model = models.get(p.pieceId)
        if (!model) asBox.add(p.pieceId)
        const obj = model ? model.clone(true) : box(sx, sy, sz, PLACEHOLDER_COLOR)
        obj.position.set(p.x, p.y, p.z)
        obj.rotation.y = p.rotY
        scene.add(obj)
        const r = Math.max(sx, sz) / 2
        minX = Math.min(minX, p.x - r)
        maxX = Math.max(maxX, p.x + r)
        minZ = Math.min(minZ, p.z - r)
        maxZ = Math.max(maxZ, p.z + r)
        maxY = Math.max(maxY, p.y + sy)
      }
      const span = Math.max(maxX - minX, maxZ - minZ, 1)
      const floor = box(span + 2, 0.02, span + 2, '#e7e5e1')
      floor.position.set((minX + maxX) / 2, -0.02, (minZ + maxZ) / 2)
      scene.add(floor)
      // Fit the pieces' bounding sphere in the narrower field of view (portrait phones are narrow).
      const aspect = canvas.clientWidth / canvas.clientHeight || 1
      const half = Math.min(Math.PI / 9, Math.atan(Math.tan(Math.PI / 9) * aspect))
      const dist = (0.5 * Math.hypot(maxX - minX, maxZ - minZ, maxY)) / Math.sin(half) + 0.3
      const az = (20 * Math.PI) / 180
      controls.target.set((minX + maxX) / 2, maxY / 3, (minZ + maxZ) / 2)
      camera.position.set(
        controls.target.x + dist * Math.cos(el) * Math.sin(az),
        controls.target.y + dist * Math.sin(el),
        controls.target.z + dist * Math.cos(el) * Math.cos(az),
      )
      if (!inline) {
        controls.minDistance = dist * 0.35
        controls.maxDistance = dist * 2.5
      }
      controls.update()
      controls.saveState()
      resetRef.current = () => {
        controls.reset()
        render()
      }
      resize()
      cb.current.onReady([...asBox].map((id) => getEquipmentPiece(id)?.labelSv ?? id))
    })

    return () => {
      alive = false
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      controls.removeEventListener('change', render)
      controls.dispose()
      for (const o of owned) o.dispose()
      renderer.dispose()
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss()
    }
  }, [slots, layout, v, variant, resetRef])

  return <canvas ref={canvasRef} className={className} hidden={hidden} aria-label={ariaLabel} role="img" />
}

interface SheetProps {
  slots: readonly StationEquipmentSlot[]
  layout: StationLayout | undefined
  /** Texts and SLICE_NUMBER come in as props: a static blockMeta import here makes Rolldown split a shared chunk out of the entry. */
  ui: typeof UI
  v: string
  onClose: () => void
}

interface InlineProps extends Omit<SheetProps, 'onClose'> {
  resetRef: MutableRefObject<() => void>
  onFailed: () => void
}

/** Slice 76 (A1/C1) — the embedded box in ActivityDetail: rotate sideways only, the sheet scrolls vertically. */
export function InlineStation3D({ slots, layout, ui: UI, v, resetRef, onFailed }: InlineProps) {
  const [phase, setPhase] = useState<Phase>('loading')
  const [boxes, setBoxes] = useState<string[]>([])
  return (
    <>
      <div className="view3d-inline">
        <StationViewer
          slots={slots}
          layout={layout}
          v={v}
          variant="inline"
          resetRef={resetRef}
          hidden={false}
          className="view3d-inline-canvas"
          ariaLabel={UI.view3dCanvasAria}
          onReady={(b) => {
            setBoxes(b)
            setPhase('ready')
          }}
          onFailed={onFailed}
        />
        {phase === 'loading' && <p className="view3d-inline-status" role="status">{UI.view3dLoading}</p>}
      </div>
      {boxes.length > 0 && <p className="muted">{UI.view3dBoxes.replace('{lista}', boxes.join(', '))}</p>}
    </>
  )
}

/** Slice 74 (C1/E1) — lazy chunk: the fullscreen sheet. Rotate/zoom, renders on change, disposes on close. */
export default function Station3DSheet({ slots, layout, ui: UI, v, onClose }: SheetProps) {
  useBodyScrollLock(true)
  const resetRef = useRef<() => void>(() => {})
  const [phase, setPhase] = useState<Phase>('loading')
  const [boxes, setBoxes] = useState<string[]>([])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="modal-backdrop station-compose-backdrop station-layout-backdrop view3d-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="view3d-title"
    >
      <div className="modal station-compose-sheet station-layout-sheet view3d-sheet">
        <h2 id="view3d-title">{UI.view3dTitle}</h2>
        <p className="station-layout-hint" role="status">
          {phase === 'failed' ? UI.view3dFailed : phase === 'loading' ? UI.view3dLoading : UI.view3dHint}
        </p>
        {/* The canvas stays mounted on failure so the renderer is disposed with the sheet. */}
        <StationViewer
          slots={slots}
          layout={layout}
          v={v}
          variant="full"
          resetRef={resetRef}
          hidden={phase === 'failed'}
          className="view3d-canvas"
          ariaLabel={UI.view3dCanvasAria}
          onReady={(b) => {
            setBoxes(b)
            setPhase('ready')
          }}
          onFailed={() => setPhase('failed')}
        />
        {phase === 'ready' && boxes.length > 0 && <p className="muted">{UI.view3dBoxes.replace('{lista}', boxes.join(', '))}</p>}
        <div className="modal-actions station-layout-actions">
          {phase === 'ready' && (
            <button type="button" className="btn-secondary" onClick={() => resetRef.current()}>
              {UI.view3dReset}
            </button>
          )}
          <button type="button" className="btn-primary" onClick={onClose}>
            {UI.view3dClose}
          </button>
        </div>
      </div>
    </div>
  )
}

/* Slice 77 (B1/D1) — static thumbnails per redskap: one hidden WebGL context, one job at a time, released when idle. */
const THUMB_W = 128
const THUMB_H = 88
let thumbGl: { renderer: WebGLRenderer; scene: Scene; camera: PerspectiveCamera; lost: boolean } | null = null
let thumbsDead = false
const thumbQueues = new Map<string, ReturnType<typeof createThumbQueue>>()

function thumbContext() {
  if (thumbGl) return thumbGl
  const canvas = document.createElement('canvas')
  canvas.width = THUMB_W
  canvas.height = THUMB_H
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(THUMB_W, THUMB_H, false)
  const scene = new Scene()
  scene.background = new Color('#f5f5f4')
  scene.add(new HemisphereLight('#ffffff', '#b8b4ad', 2.2))
  const sun = new DirectionalLight('#ffffff', 1.6)
  sun.position.set(3, 6, 4)
  scene.add(sun)
  const gl = { renderer, scene, camera: new PerspectiveCamera(40, THUMB_W / THUMB_H, 0.05, 200), lost: false }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    // Our own release also fires this; only an unexpected loss stops the thumbnails (C1: the icons stay).
    if (thumbGl === gl) gl.lost = thumbsDead = true
  })
  thumbGl = gl
  return gl
}

function releaseThumbContext() {
  const gl = thumbGl
  thumbGl = null
  if (!gl) return
  gl.renderer.dispose()
  if (!gl.renderer.getContext().isContextLost()) gl.renderer.forceContextLoss()
}

async function renderThumb(id: string, v: string): Promise<string | null> {
  const model = await loadModel(modelUrl(id, import.meta.env.BASE_URL, v))
  if (thumbsDead) return null
  const gl = thumbContext()
  const [sx, sy, sz] = pieceSize(id)
  let owned: (BufferGeometry | Material)[] = []
  let obj: Object3D
  if (model) obj = model.clone(true)
  else {
    const g = new BoxGeometry(sx, sy, sz).translate(0, sy / 2, 0)
    const m = new MeshStandardMaterial({ color: PLACEHOLDER_COLOR, roughness: 0.85 })
    owned = [g, m]
    obj = new Mesh(g, m)
  }
  obj.rotation.y = Math.PI / 2
  gl.scene.add(obj)
  const el = (35 * Math.PI) / 180
  const az = (20 * Math.PI) / 180
  const half = Math.min(Math.PI / 9, Math.atan(Math.tan(Math.PI / 9) * (THUMB_W / THUMB_H)))
  const dist = (0.5 * Math.hypot(sx, sy, sz)) / Math.sin(half)
  const ty = sy / 2
  gl.camera.position.set(dist * Math.cos(el) * Math.sin(az), ty + dist * Math.sin(el), dist * Math.cos(el) * Math.cos(az))
  gl.camera.lookAt(0, ty, 0)
  gl.renderer.render(gl.scene, gl.camera)
  const canvas = gl.renderer.domElement
  const url = gl.lost
    ? null
    : await new Promise<string | null>((res) => canvas.toBlob((b) => res(b ? URL.createObjectURL(b) : null), 'image/png'))
  gl.scene.remove(obj)
  for (const o of owned) o.dispose()
  return gl.lost ? null : url
}

/** Ask for the thumbnail of one redskap; `cb(url)` once (null = keep the icon). Returns a cancel for a job not started. */
// oxlint-disable-next-line react/only-export-components -- Slice 77 (E1): the thumbnail queue must live in this lazy chunk.
export function requestThumb(id: string, v: string, cb: (url: string | null) => void): () => void {
  let q = thumbQueues.get(v)
  if (!q) {
    q = createThumbQueue((pid) => renderThumb(pid, v), releaseThumbContext)
    thumbQueues.set(v, q)
  }
  return q.request(id, cb)
}
