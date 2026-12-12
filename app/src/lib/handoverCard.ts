import { stationEquipmentLabelText } from '../data/blockMeta'
import { aggregateStationEquipment } from '../data/equipmentPieces'
import type { Session } from '../types'
import { getPreset, listSessionItems, placeableItems } from './hall'
import { stationCards } from './stationCards'

/** Slice 73 — «Till vikarien»: auto rows (B1: saved lists only, as Förrådslista) + the coach's note. */
export function handoverCard(session: Session): {
  hall: string
  minutes: number
  stations: number
  gear?: string
  experienced: string[]
  note?: string
} | null {
  const stations = placeableItems(session).length
  const note = session.notes?.trim() || undefined
  if (!stations && !note) return null
  return {
    hall: getPreset(session.hallTemplateId).label,
    minutes: session.totalMinutes,
    stations,
    gear:
      aggregateStationEquipment(listSessionItems(session))
        .map((r) => stationEquipmentLabelText(r.labelSv, r.count))
        .join(' · ') || undefined,
    experienced: stationCards(session).filter((c) => c.experienced).map((c) => c.title),
    note,
  }
}
