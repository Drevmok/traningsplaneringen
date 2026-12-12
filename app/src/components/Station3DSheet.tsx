import { useEffect, useRef, useState } from 'react'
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
import { PILOT_GLB } from '../lib/station3d/pilot'
import { layoutToPlacements } from '../lib/station3d/placement'
import { PLACEHOLDER_COLOR, pieceSize } from '../lib/station3d/placeholders'
import type { StationEquipmentSlot, StationLayout } from '../types'

interface Props {
  slots: readonly StationEquipmentSlot[]
  layout: StationLayout | undefined
  /** Texts and SLICE_NUMBER come in as props: a static blockMeta import here makes Rolldown split a shared chunk out of the entry. */
  ui: typeof UI
  v: string
  onClose: () => void
}

type Phase = 'loading' | 'ready' | 'failed'

/** Slice 74 (C1/E1) — lazy chunk: 3D view of one station. Rotate/zoom only, renders on change, disposes on close. */
export default function Station3DSheet({ slots, layout, ui: UI, v, onClose }: Props) {
  useBodyScrollLock(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)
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

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let alive = true
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
    } catch {
      setPhase('failed')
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
    controls.maxPolarAngle = Math.PI / 2 - 0.05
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
      if (alive) setPhase('failed')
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
    const pilotIds = [...new Set(placements.map((p) => p.pieceId).filter((id) => PILOT_GLB.includes(id)))]
    void Promise.all(
      pilotIds.map((id) => loadModel(modelUrl(id, import.meta.env.BASE_URL, v)).then((m) => [id, m] as const)),
    ).then((loaded) => {
      if (!alive) return
      const models = new Map<string, Object3D | null>(loaded)
      if (pilotIds.length > 0 && pilotIds.every((id) => !models.get(id))) {
        setPhase('failed')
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
      const el = (35 * Math.PI) / 180
      const az = (20 * Math.PI) / 180
      controls.target.set((minX + maxX) / 2, maxY / 3, (minZ + maxZ) / 2)
      camera.position.set(
        controls.target.x + dist * Math.cos(el) * Math.sin(az),
        controls.target.y + dist * Math.sin(el),
        controls.target.z + dist * Math.cos(el) * Math.cos(az),
      )
      controls.minDistance = dist * 0.35
      controls.maxDistance = dist * 2.5
      controls.update()
      controls.saveState()
      resetRef.current = () => {
        controls.reset()
        render()
      }
      setBoxes(
        [...asBox].map((id) => getEquipmentPiece(id)?.labelSv ?? id),
      )
      setPhase('ready')
      resize()
    })

    return () => {
      alive = false
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      controls.removeEventListener('change', render)
      controls.dispose()
      for (const o of owned) o.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }, [slots, layout, v])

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
        <canvas ref={canvasRef} className="view3d-canvas" hidden={phase === 'failed'} aria-label={UI.view3dCanvasAria} role="img" />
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
