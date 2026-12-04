import { BLOCK_LABELS, stationEquipmentLabelText } from '../data/blockMeta'
import { floorTip } from '../data/activityTips'
import { getEquipmentPiece } from '../data/equipmentPieces'
import { getActivityById } from '../data/seedActivities'
import { placeableItems } from './hall'
import { layoutForStation } from '../data/stationLayout'
import type { Session, SessionItem, StationEquipmentSlot, StationLayout } from '../types'

export interface StationCardModel {
  rank: number
  title: string
  minutes: number
  blockLabel: string
  watch: string
  safety?: string
  equipment?: string
  equipmentSlots?: StationEquipmentSlot[]
  /** Slice 57 E1 — admin layout while the station uses the suggested list. */
  equipmentLayout?: StationLayout
  experienced: boolean
}

export function equipmentLine(slots: StationEquipmentSlot[] | undefined): string | undefined {
  if (!slots || slots.length === 0) return undefined
  return slots
    .map((slot) => {
      const label = getEquipmentPiece(slot.pieceId)?.labelSv ?? slot.pieceId
      return stationEquipmentLabelText(label, slot.count)
    })
    .join(' · ')
}

/** Slice 72 — StationSketch input for the marker miniature (same rule as runStationSketch: förslag counts). */
export function markerSketch(
  item: SessionItem,
): { slots: StationEquipmentSlot[]; layout?: StationLayout } | undefined {
  const activity = getActivityById(item.activityId)
  const slots = item.stationEquipment ?? activity?.defaultStationEquipment
  if (!slots?.length) return undefined
  return { slots, layout: layoutForStation(activity, item.stationEquipment) }
}

/** Teknik stations in pass order. The number is the order, not the map position. */
export function stationCards(session: Session): StationCardModel[] {
  return placeableItems(session).map((item, index) => {
    const activity = getActivityById(item.activityId)
    const tip = activity ? floorTip(activity) : null
    const slots = item.stationEquipment ?? activity?.defaultStationEquipment
    return {
      rank: index + 1,
      title: activity?.title ?? item.activityId,
      minutes: item.durationMinutes,
      blockLabel: BLOCK_LABELS.techniques,
      watch: tip?.watchFor || '',
      safety: tip?.safety,
      equipment: equipmentLine(slots),
      equipmentSlots: slots,
      equipmentLayout: layoutForStation(activity, item.stationEquipment),
      experienced: Boolean(activity?.experiencedCoachOnly),
    }
  })
}
