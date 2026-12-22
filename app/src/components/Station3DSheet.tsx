import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MutableRefObject } from 'react'
import {
  BoxGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  Raycaster,
  RingGeometry,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { UI } from '../data/blockMeta'
import { getEquipmentPiece } from '../data/equipmentPieces'
import { defaultLayoutFrom, doneLayout, MAX_LAYERS, sameLayout, sanitizeStationLayout } from '../data/stationLayout'
import { useBodyScrollLock } from '../lib/bodyScrollLock'
import { liftPose, nudgePose, popHistory, pushHistory, rotatePose, worldToPose } from '../lib/station3d/editorMath'
import { loadModel } from '../lib/station3d/loadModel'
import { modelUrl } from '../lib/station3d/modelUrl'
import { hasModelGlb } from '../lib/station3d/pilot'
import { LAYER_M, layoutToPlacements, SCALE_X, SCALE_Z } from '../lib/station3d/placement'
import { PLACEHOLDER_COLOR, pieceSize } from '../lib/station3d/placeholders'
import { enterVisible3dView, hasVisible3dView, leaveVisible3dView, registerThumbControl } from '../lib/station3d/contextGuard'
import { createThumbQueue } from '../lib/station3d/thumbQueue'
export { Hall3DView, type Hall3DViewProps } from './Hall3DView'
import type { StationEquipmentSlot, StationLayout, StationPose } from '../types'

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
  const hostRef = useRef<HTMLDivElement>(null)
  const cb = useRef({ onReady, onFailed })
  useEffect(() => {
    cb.current = { onReady, onFailed }
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    thumbsDead = false
    enterVisible3dView()
    const inline = variant === 'inline'
    let alive = true
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:100%;height:100%'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', ariaLabel)
    host.appendChild(canvas)
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
    } catch {
      canvas.remove()
      leaveVisible3dView()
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
    const render = () => {
      if (!alive || renderer.getContext().isContextLost()) return
      renderer.render(scene, camera)
    }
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
      canvas.remove()
      leaveVisible3dView()
    }
  }, [slots, layout, v, variant, resetRef, ariaLabel])

  return <div ref={hostRef} className={className} hidden={hidden} />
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

registerThumbControl({
  pause() {
    for (const q of thumbQueues.values()) q.pause()
    releaseThumbContext()
  },
  resume() {
    for (const q of thumbQueues.values()) q.resume()
  },
})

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
  if (thumbsDead || hasVisible3dView()) return null
  const model = await loadModel(modelUrl(id, import.meta.env.BASE_URL, v))
  if (thumbsDead || hasVisible3dView()) return null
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
  const url =
    gl.lost || hasVisible3dView()
      ? null
      : await new Promise<string | null>((res) => canvas.toBlob((b) => res(b ? URL.createObjectURL(b) : null), 'image/png'))
  gl.scene.remove(obj)
  for (const o of owned) o.dispose()
  return gl.lost || hasVisible3dView() ? null : url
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


/* Slice 78 (B1/C1/E1) — 3D station editor in the same lazy chunk: tap/drag on floor, rotate 45°, height, undo, line up. */
export interface AdminStationEditorProps {
  slots: readonly StationEquipmentSlot[]
  initialLayout?: StationLayout
  title: string
  ui: typeof UI
  v: string
  mode: 'direct' | 'form'
  saving?: boolean
  error?: 'conflict' | 'failed' | 'offline' | null
  online?: boolean
  onDone: (layout?: StationLayout) => void
  onClose: () => void
  onFailed?: () => void
}

function poseWorld(p: StationPose) {
  return {
    x: (p.x - 0.5) * SCALE_X,
    y: (p.y ?? 0) * 8 * LAYER_M,
    z: -p.z * SCALE_Z,
    rotY: Math.PI / 2 - p.yaw,
  }
}

export function AdminStationEditorSheet({
  slots,
  initialLayout,
  title,
  ui: UI,
  v,
  mode,
  saving = false,
  error = null,
  online = true,
  onDone,
  onClose,
  onFailed,
}: AdminStationEditorProps) {
  useBodyScrollLock(true)
  const [start] = useState<StationLayout>(() => sanitizeStationLayout(initialLayout, slots) ?? defaultLayoutFrom(slots))
  const [poses, setPoses] = useState<StationPose[]>(() => start.poses)
  const [selected, setSelected] = useState(0)
  const [history, setHistory] = useState<StationPose[][]>([])
  const [reset, setReset] = useState(false)
  const [phase, setPhase] = useState<Phase>('loading')
  const [boxes, setBoxes] = useState<string[]>([])

  const hostRef = useRef<HTMLDivElement>(null)
  const posesRef = useRef<StationPose[]>(poses)
  const selectedRef = useRef<number>(selected)
  const syncSceneRef = useRef<() => void>(() => {})
  const resetViewRef = useRef<() => void>(() => {})
  const cbRef = useRef({ onClose, onFailed })
  useEffect(() => {
    cbRef.current = { onClose, onFailed }
  })



  const commitPoses = useCallback((next: StationPose[], pushUndo = true) => {
    if (pushUndo) setHistory((h) => pushHistory(h, posesRef.current))
    setReset(false)
    setPoses(next)
  }, [])

  const mutateSelected = useCallback(
    (fn: (pose: StationPose) => StationPose) => {
      const idx = selectedRef.current
      const cur = posesRef.current
      if (idx < 0 || idx >= cur.length) return
      const nextPose = fn(cur[idx])
      const next = cur.map((p, i) => (i === idx ? nextPose : p))
      commitPoses(next, true)
    },
    [commitPoses],
  )

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      const { item, rest } = popHistory(h)
      if (item) {
        setReset(false)
        setPoses(item)
      }
      return rest
    })
  }, [])

  const handleLineUp = useCallback(() => {
    setHistory((h) => pushHistory(h, posesRef.current))
    setReset(true)
    setPoses(defaultLayoutFrom(slots).poses)
  }, [slots])

  useEffect(() => {
    posesRef.current = poses
    selectedRef.current = selected
    syncSceneRef.current()
  }, [poses, selected])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    thumbsDead = false
    enterVisible3dView()
    let alive = true
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:100%;height:100%'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', UI.view3dCanvasAria)
    host.appendChild(canvas)
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
    } catch {
      canvas.remove()
      leaveVisible3dView()
      cbRef.current.onFailed?.()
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
    controls.maxPolarAngle = Math.PI / 2 - 0.08
    canvas.style.touchAction = 'none'

    const render = () => {
      if (!alive || renderer.getContext().isContextLost()) return
      renderer.render(scene, camera)
    }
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
    const onLost = (e: Event) => {
      e.preventDefault()
      if (alive) {
        setPhase('failed')
        cbRef.current.onFailed?.()
      }
    }
    canvas.addEventListener('webglcontextlost', onLost)

    const makeBox = (x: number, y: number, z: number, color: string) => {
      const g = new BoxGeometry(x, y, z).translate(0, y / 2, 0)
      const m = new MeshStandardMaterial({ color, roughness: 0.85 })
      owned.push(g, m)
      return new Mesh(g, m)
    }

    // Floor reference: outer mat + inner pose-area border + subtle left→right direction strip (ansats → landning).
    const outerFloor = makeBox(SCALE_X + 1.4, 0.02, SCALE_Z + 1.4, '#e7e5e1')
    outerFloor.position.set(0, -0.02, -SCALE_Z / 2)
    scene.add(outerFloor)
    const innerFloor = makeBox(SCALE_X, 0.004, SCALE_Z, '#ddd8d0')
    innerFloor.position.set(0, 0, -SCALE_Z / 2)
    scene.add(innerFloor)
    const arrowBar = makeBox(1.2, 0.006, 0.05, '#9ca3af')
    arrowBar.position.set(0, 0.004, 0.25)
    scene.add(arrowBar)
    const arrowTipA = makeBox(0.24, 0.006, 0.05, '#9ca3af')
    arrowTipA.position.set(0.55, 0.004, 0.17)
    arrowTipA.rotation.y = -Math.PI / 4
    scene.add(arrowTipA)
    const arrowTipB = makeBox(0.24, 0.006, 0.05, '#9ca3af')
    arrowTipB.position.set(0.55, 0.004, 0.33)
    arrowTipB.rotation.y = Math.PI / 4
    scene.add(arrowTipB)

    // Selection ring on the floor around the active piece.
    const ringGeo = new RingGeometry(0.84, 1, 32)
    ringGeo.rotateX(-Math.PI / 2)
    const ringMat = new MeshBasicMaterial({ color: '#0f766e', side: DoubleSide })
    owned.push(ringGeo, ringMat)
    const ring = new Mesh(ringGeo, ringMat)
    ring.position.y = 0.016
    ring.visible = false
    scene.add(ring)

    const groups = new Map<number, Group>()
    const radii = new Map<number, number>()

    const syncScene = () => {
      const cur = posesRef.current
      for (let i = 0; i < cur.length; i++) {
        const grp = groups.get(i)
        if (!grp) continue
        const w = poseWorld(cur[i])
        grp.position.set(w.x, w.y, w.z)
        grp.rotation.y = w.rotY
      }
      const sel = selectedRef.current
      const selPose = cur[sel]
      if (selPose && groups.has(sel)) {
        const w = poseWorld(selPose)
        const rad = radii.get(sel) ?? 0.6
        ring.position.set(w.x, 0.016, w.z)
        ring.scale.set(rad, 1, rad)
        ring.visible = true
      } else {
        ring.visible = false
      }
      render()
    }
    syncSceneRef.current = syncScene

    const raycaster = new Raycaster()
    const ndc = new Vector2()
    const floorPlane = new Plane(new Vector3(0, 1, 0), 0)
    const hitPoint = new Vector3()

    let dragIdx: number | null = null
    let dragOffsetX = 0
    let dragOffsetZ = 0
    let dragStartPoses: StationPose[] | null = null
    let dragMoved = false

    const setRay = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return false
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      return true
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      if (!setRay(e)) return
      const roots = [...groups.values()]
      const hits = raycaster.intersectObjects(roots, true)
      if (hits.length === 0) return
      let obj: Object3D | null = hits[0].object
      let idx: number | null = null
      while (obj) {
        if (typeof obj.userData.poseIndex === 'number') {
          idx = obj.userData.poseIndex
          break
        }
        obj = obj.parent
      }
      if (idx === null) return
      e.stopPropagation()
      controls.enabled = false
      selectedRef.current = idx
      setSelected(idx)
      dragIdx = idx
      dragStartPoses = posesRef.current.map((p) => ({ ...p }))
      dragMoved = false
      const curPose = posesRef.current[idx]
      const pw = poseWorld(curPose)
      if (raycaster.ray.intersectPlane(floorPlane, hitPoint)) {
        dragOffsetX = pw.x - hitPoint.x
        dragOffsetZ = pw.z - hitPoint.z
      } else {
        dragOffsetX = 0
        dragOffsetZ = 0
      }
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        // Synthetic pointer events in tests may not support capture.
      }
      syncScene()
    }

    const onPointerMove = (e: PointerEvent) => {
      if (dragIdx === null) return
      if (!setRay(e)) return
      if (!raycaster.ray.intersectPlane(floorPlane, hitPoint)) return
      const { x, z } = worldToPose(hitPoint.x + dragOffsetX, hitPoint.z + dragOffsetZ, true)
      const cur = posesRef.current
      const prev = cur[dragIdx]
      if (!prev || (prev.x === x && prev.z === z)) return
      dragMoved = true
      posesRef.current = cur.map((p, i) => (i === dragIdx ? { ...p, x, z } : p))
      syncScene()
    }

    const endDrag = (e: PointerEvent) => {
      if (dragIdx === null) return
      controls.enabled = true
      try {
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
      } catch {
        // Ignore if not captured.
      }
      const moved = dragMoved
      const snapStart = dragStartPoses
      const finalPoses = posesRef.current
      dragIdx = null
      dragStartPoses = null
      dragMoved = false
      if (moved && snapStart) {
        setHistory((h) => pushHistory(h, snapStart))
        setReset(false)
        setPoses(finalPoses)
      }
    }

    // Capture phase ensures piece hit runs before OrbitControls' bubble listener.
    canvas.addEventListener('pointerdown', onPointerDown, true)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', endDrag)
    canvas.addEventListener('pointercancel', endDrag)

    const initialPoses = posesRef.current
    const pilotIds = [...new Set(initialPoses.map((p) => p.pieceId).filter((id) => hasModelGlb(id)))]
    void Promise.all(
      pilotIds.map((id) => loadModel(modelUrl(id, import.meta.env.BASE_URL, v)).then((m) => [id, m] as const)),
    ).then((loaded) => {
      if (!alive) return
      const models = new Map<string, Object3D | null>(loaded)
      const asBox = new Set<string>()
      let minX = Infinity
      let maxX = -Infinity
      let minZ = Infinity
      let maxZ = -Infinity
      let maxY = 0
      for (let i = 0; i < initialPoses.length; i++) {
        const p = initialPoses[i]
        const [sx, sy, sz] = pieceSize(p.pieceId)
        const model = models.get(p.pieceId)
        if (!model) asBox.add(p.pieceId)
        const grp = new Group()
        grp.userData.poseIndex = i
        grp.add(model ? model.clone(true) : makeBox(sx, sy, sz, PLACEHOLDER_COLOR))
        const w = poseWorld(p)
        grp.position.set(w.x, w.y, w.z)
        grp.rotation.y = w.rotY
        scene.add(grp)
        groups.set(i, grp)
        const r = Math.max(sx, sz) / 2
        radii.set(i, r * 1.25 + 0.14)
        minX = Math.min(minX, w.x - r)
        maxX = Math.max(maxX, w.x + r)
        minZ = Math.min(minZ, w.z - r)
        maxZ = Math.max(maxZ, w.z + r)
        maxY = Math.max(maxY, w.y + sy)
      }
      if (!Number.isFinite(minX)) {
        minX = -2
        maxX = 2
        minZ = -SCALE_Z
        maxZ = 0
        maxY = 1
      }
      const aspect = canvas.clientWidth / canvas.clientHeight || 1
      const half = Math.min(Math.PI / 9, Math.atan(Math.tan(Math.PI / 9) * aspect))
      const span = Math.max(Math.hypot(maxX - minX, maxZ - minZ, maxY), 3.2)
      const dist = (0.55 * span) / Math.sin(half) + 0.8
      const el = (38 * Math.PI) / 180
      const az = (16 * Math.PI) / 180
      controls.target.set((minX + maxX) / 2, maxY / 3, (minZ + maxZ) / 2)
      camera.position.set(
        controls.target.x + dist * Math.cos(el) * Math.sin(az),
        controls.target.y + dist * Math.sin(el),
        controls.target.z + dist * Math.cos(el) * Math.cos(az),
      )
      controls.minDistance = Math.max(1.5, dist * 0.35)
      controls.maxDistance = Math.max(14, dist * 2.5)
      controls.update()
      controls.saveState()
      resetViewRef.current = () => {
        controls.reset()
        render()
      }
      resize()
      syncScene()
      setBoxes([...asBox].map((id) => getEquipmentPiece(id)?.labelSv ?? id))
      setPhase('ready')
    })

    return () => {
      alive = false
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('pointerdown', onPointerDown, true)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', endDrag)
      canvas.removeEventListener('pointercancel', endDrag)
      controls.removeEventListener('change', render)
      controls.dispose()
      for (const o of owned) o.dispose()
      renderer.dispose()
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss()
      canvas.remove()
      leaveVisible3dView()
    }
  }, [slots, v, UI.view3dCanvasAria])

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement | null)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (poses.length === 0) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      mutateSelected((p) => nudgePose(p, -1, 0))
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      mutateSelected((p) => nudgePose(p, 1, 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      mutateSelected((p) => nudgePose(p, 0, 1))
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      mutateSelected((p) => nudgePose(p, 0, -1))
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault()
      mutateSelected((p) => rotatePose(p))
    } else if (e.key === 'PageUp') {
      e.preventDefault()
      mutateSelected((p) => liftPose(p, 1))
    } else if (e.key === 'PageDown') {
      e.preventDefault()
      mutateSelected((p) => liftPose(p, -1))
    }
  }

  const currentPose = poses[selected]
  const currentLayers = currentPose ? Math.round((currentPose.y ?? 0) * MAX_LAYERS) : 0
  const currentLayout: StationLayout = !reset && start.surface ? { v: 1, poses, surface: start.surface } : { v: 1, poses }
  const dirty = reset ? initialLayout !== undefined : !sameLayout(currentLayout, start)
  const empty = poses.length === 0

  const handleConfirm = () => {
    onDone(doneLayout(start, currentLayout, initialLayout, reset, empty))
  }

  return (
    <div
      className="modal-backdrop station-compose-backdrop station-layout-backdrop view3d-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="station-editor-title"
      onKeyDown={handleKeyDown}
    >
      <div className="modal station-compose-sheet station-layout-sheet view3d-sheet station-editor-sheet">
        <h2 id="station-editor-title">
          {UI.stationEditorTitle}: {title}
        </h2>
        <p className="station-layout-hint" role="status">
          {phase === 'loading' ? UI.view3dLoading : UI.stationEditorHint}
        </p>
        <div
          ref={hostRef}
          className="station-editor-canvas"
          tabIndex={0}
        />
        {phase === 'ready' && boxes.length > 0 && (
          <p className="muted station-editor-boxes">{UI.view3dBoxes.replace('{lista}', boxes.join(', '))}</p>
        )}
        {!empty && (
          <div className="station-editor-chips" role="group" aria-label={UI.ownEquipment}>
            {poses.map((p, i) => {
              const label = getEquipmentPiece(p.pieceId)?.labelSv ?? p.pieceId
              const active = i === selected
              return (
                <button
                  key={p.pieceId + '-' + i}
                  type="button"
                  className={active ? 'station-editor-chip is-selected' : 'station-editor-chip'}
                  aria-pressed={active}
                  onClick={() => setSelected(i)}
                >
                  {i + 1}. {label}
                </button>
              )
            })}
          </div>
        )}
        {!empty && (
          <div className="station-editor-controls">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => mutateSelected((p) => rotatePose(p))}
            >
              {UI.stationEditorRotate45}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={currentLayers >= MAX_LAYERS}
              onClick={() => mutateSelected((p) => liftPose(p, 1))}
            >
              {UI.stationLayoutRaise}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={currentLayers <= 0}
              onClick={() => mutateSelected((p) => liftPose(p, -1))}
            >
              {UI.stationLayoutLower}
            </button>
            {currentLayers > 0 && (
              <span className="station-layout-layer">{UI.stationLayoutLayer(currentLayers)}</span>
            )}
            <button type="button" className="btn-secondary" disabled={history.length === 0} onClick={handleUndo}>
              {UI.stationEditorUndo}
            </button>
            <button type="button" className="btn-secondary" onClick={handleLineUp}>
              {UI.stationEditorLineUp}
            </button>
            <button type="button" className="btn-secondary" onClick={() => resetViewRef.current()}>
              {UI.view3dReset}
            </button>
          </div>
        )}
        {mode === 'direct' && !online && <p className="admin-offline muted">{UI.adminOffline}</p>}
        {mode === 'direct' && error && (
          <p className="admin-error" role="alert">
            {error === 'conflict' ? UI.adminSaveConflict : error === 'offline' ? UI.adminOffline : UI.adminSaveFailed}
          </p>
        )}
        <div className="modal-actions station-layout-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            {UI.adminCancel}
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={mode === 'direct' && (!online || saving || !dirty)}
            onClick={handleConfirm}
          >
            {mode === 'direct' ? UI.adminFormSave : UI.stationLayoutDone}
          </button>
        </div>
      </div>
    </div>
  )
}
