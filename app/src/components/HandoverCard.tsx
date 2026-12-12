import { UI } from '../data/blockMeta'
import { handoverCard } from '../lib/handoverCard'
import type { Session } from '../types'

/** Slice 73 C1/E1 — «Till vikarien» on Delat pass and in Skriv ut passet. Empty rows are not rendered. */
export function HandoverCard({ session }: { session: Session }) {
  const c = handoverCard(session)
  if (!c) return null
  const rows: [string, string | number | undefined][] = [
    [UI.handoverHall, c.hall],
    [UI.handoverTime, `${c.minutes} min`],
    [UI.handoverStations, c.stations || undefined],
    [UI.stationEquipmentHeading, c.gear],
    [UI.experiencedCoach, c.experienced.join(' · ') || undefined],
  ]
  return (
    <section className="handover">
      <h2>{UI.handoverTitle}</h2>
      {rows.map(([label, value]) => value !== undefined && <p key={label}>{label}: {value}</p>)}
      {c.note && <p>{c.note}</p>}
    </section>
  )
}
