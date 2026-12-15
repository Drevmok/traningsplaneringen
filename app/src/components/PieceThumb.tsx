import { useEffect, useRef, useState } from 'react'
import { isKnownPieceId } from '../data/equipmentPieces'
import { webglAvailable } from '../lib/station3d/webgl'
import { EquipmentIcon } from './equipmentMark'

/** Slice 77 (B1/D1) — session cache of finished thumbnails (id → image URL); a reopened sheet shows them at once. */
const shown = new Map<string, string>()

/**
 * Slice 77 (A1/C1) — static 3D thumbnail for one redskap (64×44, like the icon). The icon stays until the image is
 * ready; without WebGL it is the only thing. The renderer lives in the lazy 3D chunk; `v` = SLICE_NUMBER.
 */
export function PieceThumb({ pieceId, v }: { pieceId: string; v: string }) {
  const [url, setUrl] = useState(() => shown.get(pieceId))
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (url || !el || !isKnownPieceId(pieceId) || !webglAvailable()) return
    let cancel = () => {}
    let on = true
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return
        io.disconnect()
        import('./Station3DSheet').then(
          (m) => {
            if (on)
              cancel = m.requestThumb(pieceId, v, (u) => {
                if (!u) return
                shown.set(pieceId, u)
                setUrl(u)
              })
          },
          () => {},
        )
      },
      { rootMargin: '100px' },
    )
    io.observe(el)
    return () => {
      on = false
      io.disconnect()
      cancel()
    }
  }, [pieceId, url, v])
  return url ? (
    <img className="equipment-icon equipment-thumb" src={url} alt="" aria-hidden />
  ) : (
    <span ref={ref} className="equipment-icon">
      <EquipmentIcon pieceId={pieceId} />
    </span>
  )
}
