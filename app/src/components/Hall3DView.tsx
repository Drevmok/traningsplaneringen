import { useEffect, useRef, useState } from 'react'
import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  Raycaster,
  RingGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Texture,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { UI } from '../data/blockMeta'
import type { HallPlanShape, HallPreset } from '../data/hallPresets'
import type { HallPlacement, StationEquipmentSlot, StationLayout } from '../types'
import { enterVisible3dView, leaveVisible3dView } from '../lib/station3d/contextGuard'
import {
  HALL_D,
  HALL_STATION_SCALE,
  HALL_W,
  hallWorldToNorm,
  normToHallWorld,
  parsePlanPoly,
  planRectToWorld,
} from '../lib/station3d/hall3dMath'
import { loadModel } from '../lib/station3d/loadModel'
import { modelUrl } from '../lib/station3d/modelUrl'
import { hasModelGlb } from '../lib/station3d/pilot'
import { layoutToPlacements } from '../lib/station3d/placement'
import { PLACEHOLDER_COLOR, pieceSize } from '../lib/station3d/placeholders'

export interface Hall3DStep {
  itemId: string
  rank?: number
  slots: readonly StationEquipmentSlot[]
  layout?: StationLayout
}

export interface Hall3DViewProps {
  preset: HallPreset
  steps: readonly Hall3DStep[]
  placements: readonly HallPlacement[]
  showFlow: boolean
  placeModeItemId: string | null
  selectedItemId: string | null
  ui: typeof UI
  v: string
  onPlaceAt: (itemId: string, x: number, y: number) => void
  onStationTap: (itemId: string) => void
  onFailed: () => void
}

const PLAN_STYLE: Record<HallPlanShape['kind'], { color: string; h: number }> = {
  floor: { color: '#eef2f6', h: 0.015 },
  mat: { color: '#dbeafe', h: 0.03 },
  track: { color: '#e2e8f0', h: 0.04 },
  line: { color: '#94a3b8', h: 0.035 },
  block: { color: '#cbd5e1', h: 0.18 },
  wall: { color: '#94a3b8', h: 0.32 },
  rail: { color: '#64748b', h: 0.24 },
  bars: { color: '#64748b', h: 0.24 },
  poly: { color: '#bfdbfe', h: 0.045 },
}

function makeBadgeSprite(rank: number, active: boolean, owned: (BufferGeometry | Material | Texture)[]): Sprite {
  const size = 64
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (ctx) {
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, 26, 0, Math.PI * 2)
    ctx.fillStyle = active ? '#0284c7' : '#0f172a'
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = '#ffffff'
    ctx.stroke()
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(rank), size / 2, size / 2 + 1)
  }
  const tex = new CanvasTexture(c)
  const mat = new SpriteMaterial({ map: tex, depthTest: false })
  owned.push(tex, mat)
  const sp = new Sprite(mat)
  sp.scale.set(1.15, 1.15, 1)
  sp.position.set(0, 1.75, 0)
  sp.renderOrder = 20
  return sp
}

function buildPlanGroup(preset: HallPreset, owned: (BufferGeometry | Material | Texture)[]): Group {
  const g = new Group()
  const baseGeo = new BoxGeometry(HALL_W, 0.08, HALL_D)
  const baseMat = new MeshStandardMaterial({ color: '#f8fafc', roughness: 0.92 })
  owned.push(baseGeo, baseMat)
  const base = new Mesh(baseGeo, baseMat)
  base.position.set(0, -0.04, 0)
  g.add(base)

  const borderPts = [
    -HALL_W / 2, 0.02, -HALL_D / 2, HALL_W / 2, 0.02, -HALL_D / 2,
    HALL_W / 2, 0.02, -HALL_D / 2, HALL_W / 2, 0.02, HALL_D / 2,
    HALL_W / 2, 0.02, HALL_D / 2, -HALL_W / 2, 0.02, HALL_D / 2,
    -HALL_W / 2, 0.02, HALL_D / 2, -HALL_W / 2, 0.02, -HALL_D / 2,
  ]
  const borderGeo = new BufferGeometry()
  borderGeo.setAttribute('position', new Float32BufferAttribute(borderPts, 3))
  const borderMat = new LineBasicMaterial({ color: '#cbd5e1' })
  owned.push(borderGeo, borderMat)
  g.add(new LineSegments(borderGeo, borderMat))

  for (const s of preset.plan ?? []) {
    const style = PLAN_STYLE[s.kind] ?? PLAN_STYLE.mat
    if (s.kind === 'poly' && s.d) {
      const pts = parsePlanPoly(s.d)
      if (pts.length >= 3) {
        const shape = new Shape(pts.map((p) => new Vector2(p.x, -p.z)))
        const geo = new ShapeGeometry(shape)
        const mat = new MeshStandardMaterial({ color: style.color, roughness: 0.9 })
        owned.push(geo, mat)
        const mesh = new Mesh(geo, mat)
        mesh.rotation.x = -Math.PI / 2
        mesh.position.y = style.h
        g.add(mesh)
      }
      continue
    }
    const { cx, cz, w, d } = planRectToWorld(s)
    if (w <= 0 || d <= 0) continue
    const geo = new BoxGeometry(w, style.h, d)
    const mat = new MeshStandardMaterial({ color: style.color, roughness: 0.88 })
    owned.push(geo, mat)
    const mesh = new Mesh(geo, mat)
    mesh.position.set(cx, style.h / 2, cz)
    g.add(mesh)
  }
  return g
}

export function Hall3DView({
  preset,
  steps,
  placements,
  showFlow,
  placeModeItemId,
  selectedItemId,
  ui,
  v,
  onPlaceAt,
  onStationTap,
  onFailed,
}: Hall3DViewProps) {
  const byId = new Map(placements.map((p) => [p.sessionItemId, p]))
  const stations = steps
    .filter((s) => s.rank && byId.has(s.itemId))
    .map((s) => {
      const p = byId.get(s.itemId)!
      return { id: s.itemId, rank: s.rank!, x: p.x, y: p.y, slots: s.slots, layout: s.layout }
    })
  const flow = showFlow
    ? stations.slice(0, -1).map((a, i) => {
        const b = stations[i + 1]
        return { fromId: a.id, toId: b.id, x1: a.x, y1: a.y, x2: b.x, y2: b.y }
      })
    : []
  const hostRef = useRef<HTMLDivElement>(null)
  const resetViewRef = useRef<() => void>(() => {})
  const syncRef = useRef<() => void>(() => {})
  const [ready, setReady] = useState(false)
  const propsRef = useRef({ preset, stations, flow, placeModeItemId, selectedItemId, v, onPlaceAt, onStationTap, onFailed })
  useEffect(() => {
    propsRef.current = { preset, stations, flow, placeModeItemId, selectedItemId, v, onPlaceAt, onStationTap, onFailed }
    syncRef.current()
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    enterVisible3dView()
    let alive = true
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:100%;height:100%'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', ui.hallOverview)
    host.appendChild(canvas)

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
    } catch {
      canvas.remove()
      leaveVisible3dView()
      propsRef.current.onFailed()
      return
    }

    const scene = new Scene()
    scene.background = new Color('#f5f5f4')
    scene.add(new HemisphereLight('#ffffff', '#b8b4ad', 2.1))
    const sun = new DirectionalLight('#ffffff', 1.4)
    sun.position.set(8, 18, 10)
    scene.add(sun)

    const camera = new PerspectiveCamera(40, 16 / 10, 0.2, 200)
    const controls = new OrbitControls(camera, canvas)
    controls.enablePan = true
    controls.enableZoom = true
    controls.minPolarAngle = 0.15
    controls.maxPolarAngle = Math.PI / 2 - 0.12
    controls.minDistance = 8
    controls.maxDistance = 52
    canvas.style.touchAction = 'none'

    const setDefaultCamera = () => {
      const aspect = Math.max(camera.aspect || 1.6, 0.5)
      const zoomOut = aspect < 1.25 ? 1.25 / aspect : 1
      camera.position.set(0, 16.5 * zoomOut, 18.5 * zoomOut)
      controls.target.set(0, 0, 0)
      controls.update()
      controls.saveState()
    }

    const render = () => {
      if (!alive || renderer.getContext().isContextLost()) return
      renderer.render(scene, camera)
    }
    controls.addEventListener('change', render)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    let planGroup: Group | null = null
    let planOwned: (BufferGeometry | Material | Texture)[] = []
    let planId = ''

    const stationsRoot = new Group()
    scene.add(stationsRoot)
    const stationGroups = new Map<string, Group>()
    let stationsOwned: (BufferGeometry | Material | Texture)[] = []
    let flowLine: LineSegments | null = null
    let flowOwned: (BufferGeometry | Material | Texture)[] = []
    let syncToken = 0

    const disposeList = (list: (BufferGeometry | Material | Texture)[]) => {
      for (const o of list) o.dispose()
      list.length = 0
    }

    const rebuildFlow = () => {
      if (flowLine) {
        scene.remove(flowLine)
        flowLine = null
      }
      disposeList(flowOwned)
      const segs = propsRef.current.flow
      if (!segs.length) return
      const verts: number[] = []
      for (const s of segs) {
        const g1 = stationGroups.get(s.fromId)
        const g2 = stationGroups.get(s.toId)
        const a = g1 ? { x: g1.position.x, z: g1.position.z } : normToHallWorld(s.x1, s.y1)
        const b = g2 ? { x: g2.position.x, z: g2.position.z } : normToHallWorld(s.x2, s.y2)
        verts.push(a.x, 0.08, a.z, b.x, 0.08, b.z)
      }
      const geo = new BufferGeometry()
      geo.setAttribute('position', new Float32BufferAttribute(verts, 3))
      const mat = new LineBasicMaterial({ color: '#0284c7' })
      flowOwned.push(geo, mat)
      flowLine = new LineSegments(geo, mat)
      scene.add(flowLine)
    }

    const syncScene = () => {
      if (!alive) return
      const { preset: curPreset, stations: curStations, selectedItemId: selId, v: ver } = propsRef.current
      if (planId !== curPreset.id) {
        if (planGroup) scene.remove(planGroup)
        disposeList(planOwned)
        planGroup = buildPlanGroup(curPreset, planOwned)
        scene.add(planGroup)
        planId = curPreset.id
      }

      const token = ++syncToken
      stationsRoot.clear()
      stationGroups.clear()
      disposeList(stationsOwned)

      const neededUrls = new Map<string, string>()
      for (const st of curStations) {
        const pos = normToHallWorld(st.x, st.y)
        const g = new Group()
        g.position.set(pos.x, 0, pos.z)
        g.userData.stationId = st.id

        const isSel = selId === st.id
        const discGeo = new CircleGeometry(1.12, 24)
        const discMat = new MeshBasicMaterial({
          color: isSel ? '#bae6fd' : '#e2e8f0',
          transparent: true,
          opacity: isSel ? 0.55 : 0.35,
        })
        const ringGeo = new RingGeometry(1.04, 1.2, 24)
        const ringMat = new MeshBasicMaterial({ color: isSel ? '#0284c7' : '#334155' })
        stationsOwned.push(discGeo, discMat, ringGeo, ringMat)

        const disc = new Mesh(discGeo, discMat)
        disc.rotation.x = -Math.PI / 2
        disc.position.y = 0.055
        disc.userData.stationId = st.id
        g.add(disc)

        const ring = new Mesh(ringGeo, ringMat)
        ring.rotation.x = -Math.PI / 2
        ring.position.y = 0.06
        ring.userData.stationId = st.id
        g.add(ring)

        const badge = makeBadgeSprite(st.rank, isSel, stationsOwned)
        badge.userData.stationId = st.id
        g.add(badge)

        const equipGroup = new Group()
        equipGroup.scale.setScalar(HALL_STATION_SCALE)
        equipGroup.position.y = 0.05
        g.add(equipGroup)
        g.userData.equipGroup = equipGroup

        for (const p of layoutToPlacements(st.layout, st.slots)) {
          if (hasModelGlb(p.pieceId)) {
            neededUrls.set(p.pieceId, modelUrl(p.pieceId, import.meta.env.BASE_URL, ver))
          }
        }

        stationsRoot.add(g)
        stationGroups.set(st.id, g)
      }

      rebuildFlow()
      render()

      const entries = [...neededUrls.entries()]
      void Promise.all(entries.map(async ([id, url]) => [id, await loadModel(url)] as const)).then((loaded) => {
        if (!alive || token !== syncToken) return
        const models = new Map<string, Object3D | null>(loaded)
        for (const st of curStations) {
          const g = stationGroups.get(st.id)
          const equipGroup = g?.userData.equipGroup as Group | undefined
          if (!equipGroup) continue
          equipGroup.clear()
          for (const p of layoutToPlacements(st.layout, st.slots)) {
            const tmpl = models.get(p.pieceId)
            let obj: Object3D
            if (tmpl) {
              obj = tmpl.clone(true)
            } else {
              const [sx, sy, sz] = pieceSize(p.pieceId)
              const boxGeo = new BoxGeometry(sx, sy, sz).translate(0, sy / 2, 0)
              const boxMat = new MeshStandardMaterial({ color: PLACEHOLDER_COLOR, roughness: 0.85 })
              stationsOwned.push(boxGeo, boxMat)
              obj = new Mesh(boxGeo, boxMat)
            }
            obj.position.set(p.x, p.y, p.z)
            obj.rotation.y = p.rotY
            obj.traverse((child) => {
              child.userData.stationId = st.id
            })
            equipGroup.add(obj)
          }
        }
        render()
        setReady(true)
      })
    }

    syncRef.current = syncScene

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      render()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const onLost = (e: Event) => {
      e.preventDefault()
      if (alive) propsRef.current.onFailed()
    }
    canvas.addEventListener('webglcontextlost', onLost)

    const raycaster = new Raycaster()
    const floorPlane = new Plane(new Vector3(0, 1, 0), 0)
    const ndc = new Vector2()
    const hitPt = new Vector3()

    const setRay = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)
    }

    let drag: {
      id: string
      pointerId: number
      startX: number
      startY: number
      offsetX: number
      offsetZ: number
      moved: boolean
      nx: number
      ny: number
      group: Group
    } | null = null

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      setRay(e)
      const placeId = propsRef.current.placeModeItemId
      if (placeId) {
        if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
          const { x, y } = hallWorldToNorm(hitPt.x, hitPt.z)
          e.stopPropagation()
          propsRef.current.onPlaceAt(placeId, x, y)
        }
        return
      }
      const hits = raycaster.intersectObjects([...stationGroups.values()], true)
      const first = hits.find((h) => typeof h.object.userData.stationId === 'string')
      if (!first) return
      const id = first.object.userData.stationId as string
      const group = stationGroups.get(id)
      if (!group) return
      e.stopPropagation()
      controls.enabled = false
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        // Synthetic events in tests may not have an active pointer id
      }
      let offsetX = 0
      let offsetZ = 0
      if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
        offsetX = group.position.x - hitPt.x
        offsetZ = group.position.z - hitPt.z
      }
      const norm = hallWorldToNorm(group.position.x, group.position.z)
      drag = {
        id,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        offsetX,
        offsetZ,
        moved: false,
        nx: norm.x,
        ny: norm.y,
        group,
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.pointerId) return
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) {
        drag.moved = true
      }
      if (!drag.moved) return
      setRay(e)
      if (!raycaster.ray.intersectPlane(floorPlane, hitPt)) return
      const { x, y } = hallWorldToNorm(hitPt.x + drag.offsetX, hitPt.z + drag.offsetZ)
      drag.nx = x
      drag.ny = y
      const w = normToHallWorld(x, y)
      drag.group.position.set(w.x, 0, w.z)
      rebuildFlow()
      render()
    }

    const endDrag = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.pointerId) return
      const cur = drag
      drag = null
      controls.enabled = true
      try {
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
      } catch {
        // ignore
      }
      if (cur.moved) {
        propsRef.current.onPlaceAt(cur.id, cur.nx, cur.ny)
      } else if (e.type === 'pointerup') {
        propsRef.current.onStationTap(cur.id)
      }
    }

    canvas.addEventListener('pointerdown', onPointerDown, true)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', endDrag)
    canvas.addEventListener('pointercancel', endDrag)

    resize()
    setDefaultCamera()
    resetViewRef.current = () => {
      setDefaultCamera()
      render()
    }
    syncScene()

    return () => {
      alive = false
      syncRef.current = () => {}
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('pointerdown', onPointerDown, true)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', endDrag)
      canvas.removeEventListener('pointercancel', endDrag)
      controls.removeEventListener('change', render)
      controls.dispose()
      disposeList(planOwned)
      disposeList(stationsOwned)
      disposeList(flowOwned)
      renderer.dispose()
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss()
      canvas.remove()
      leaveVisible3dView()
    }
  }, [ui.hallOverview])

  return (
    <div className="hall-canvas-wrap">
      <div
        ref={hostRef}
        className={placeModeItemId ? 'hall-canvas is-place-mode' : 'hall-canvas'}
        style={{ background: '#f5f5f4', overflow: 'hidden' }}
        data-hall-3d-ready={ready ? 'true' : 'false'}
      >
        <button
          type="button"
          className="btn-secondary"
          style={{ position: 'absolute', top: 8, right: 8, zIndex: 2, minHeight: 36 }}
          onClick={() => resetViewRef.current()}
        >
          {ui.view3dReset}
        </button>
      </div>
      <p className="muted" style={{ margin: '6px 0 0' }}>Dra en station för att flytta · dra på golvet för att snurra</p>
    </div>
  )
}
