import { useState } from 'react'
import { createPortal } from 'react-dom'
import { BLOCK_LABELS, BLOCK_ORDER, UI } from '../data/blockMeta'
import { getActivityById } from '../data/seedActivities'
import { usePassPrint } from '../lib/bodyPrint'
import { unlockRunSignal } from '../lib/runSignal'
import { hasDraft } from '../lib/session'
import { countSessionItems, placeableItems } from '../lib/hall'
import { stationCards } from '../lib/stationCards'
import type { Session } from '../types'
import { HallCanvas } from './HallCanvas'
import { HandoverCard } from './HandoverCard'
import { PassPrint } from './PassPrint'
import { ReplaceDraftConfirm } from './ReplaceDraftConfirm'
import { enterPresentation } from '../lib/presentation'
import { aggregateStationEquipment } from '../data/equipmentPieces'
import { listSessionItems } from '../lib/hall'
import { loadCoachTips } from '../lib/coachTips'
import { HallBoard } from './HallBoard'
import { ForradslistaSheet } from './ForradslistaSheet'
import { easierOf, swapSessionActivity } from '../lib/variantLinks'

interface Props {
  session: Session
  /** Slice 81 C1 — receives the guest copy, so run/save use what the substitute sees. */
  onSave: (run: boolean, session: Session) => void
  onRun: (session: Session) => void
}

export function SharePass({ session, onSave, onRun }: Props) {
  /** Slice 81 B1 — local copy of the shared pass; «Lättare» swaps only here, nothing is saved. */
  const [guestSession, setGuestSession] = useState(session)
  const [seenSession, setSeenSession] = useState(session)
  if (session !== seenSession) {
    // A new #dela= link replaces the copy.
    setSeenSession(session)
    setGuestSession(session)
  }
  const cards = stationCards(guestSession)
  const experiencedRows = placeableItems(guestSession).flatMap((item, index) => {
    const activity = getActivityById(item.activityId)
    if (!activity?.experiencedCoachOnly) return []
    return [{ itemId: item.id, rank: index + 1, title: activity.title, easier: easierOf(activity, getActivityById) }]
  })
  const [pendingRun, setPendingRun] = useState<boolean | null>(null)
  /** Slice 80 C1 — Golvklart / Förrådslista as component state; `#dela=` stays untouched. */
  const [guestView, setGuestView] = useState<'none' | 'floor' | 'forrad'>('none')
  const [guestTips] = useState(() => loadCoachTips())

  const pp = usePassPrint()

  function leave() {
    window.location.hash = ''
  }

  function askSave(run: boolean) {
    if (hasDraft()) setPendingRun(run)
    else onSave(run, guestSession)
  }

  if (guestView === 'floor') {
    return (
      <HallBoard
        sharedGuest
        initialFloor
        session={guestSession}
        onChange={() => {}}
        onBack={() => setGuestView('none')}
        tips={guestTips}
        onDismissTip={() => {}}
      />
    )
  }

  return (
    <div className="share-pass">
      <p className="share-banner" role="status">
        {UI.shareBanner}
      </p>
      <header className="share-head">
        <h1>{guestSession.title}</h1>
        <p>{guestSession.totalMinutes} min</p>
      </header>
      {experiencedRows.length > 0 && (
        <section className="share-experienced no-print" aria-labelledby="share-experienced-title">
          <h2 id="share-experienced-title">{UI.experiencedCoach}</h2>
          <ul>
            {experiencedRows.map((row) => {
              const easierId = row.easier?.id
              return (
              <li key={row.itemId}>
                <span>
                  {row.rank}. {row.title}
                </span>
                {row.easier ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    aria-label={`${UI.easier}: ${row.title}`}
                    onClick={() =>
                      setGuestSession((s) => easierId ? swapSessionActivity(s, row.itemId, easierId) : s)
                    }
                  >
                    {UI.easier}
                  </button>
                ) : null}
              </li>
              )
            })}
          </ul>
        </section>
      )}
      <div className="share-actions no-print">
        <button
          type="button"
          className="btn-primary"
          disabled={countSessionItems(guestSession) < 1}
          aria-label={UI.runPassAria}
          onClick={() => {
            unlockRunSignal()
            enterPresentation()
            onRun(guestSession)
          }}
        >
          {UI.runPass}
        </button>
        {cards.length > 0 && (
          <button type="button" className="btn-secondary" onClick={() => askSave(true)}>
            {UI.saveAndRun}
          </button>
        )}
        <button
          type="button"
          className={cards.length > 0 ? 'btn-secondary' : 'btn-primary'}
          onClick={() => askSave(false)}
        >
          {UI.saveHere}
        </button>
        <button type="button" className="btn-secondary" onClick={pp.print}>
          {UI.exportPrintPass}
        </button>
        {pp.stalled && <p className="muted" role="status">{UI.printStalled}</p>}
        <button type="button" className="btn-secondary" onClick={() => setGuestView('floor')}>
          {UI.hallFloorReady}
        </button>
        <button
          type="button"
          className="btn-secondary"
          aria-label={UI.forradslistaOpenAria}
          onClick={() => setGuestView('forrad')}
        >
          {UI.forradslistaOpen}
        </button>
        <button type="button" className="btn-text" onClick={leave}>
          {UI.shareExit}
        </button>
      </div>

      <HandoverCard session={guestSession} />

      <section>
        <h2>{UI.sessionBuilder}</h2>
        <ol className="pass-timeline">
          {BLOCK_ORDER.map((type) => {
            const block = guestSession.blocks.find((b) => b.type === type)
            if (!block || block.items.length === 0) return null
            return (
              <li key={type}>
                <h3>
                  {BLOCK_LABELS[type]} · {block.items.reduce((sum, item) => sum + item.durationMinutes, 0)} min
                </h3>
                <ul>
                  {[...block.items]
                    .sort((a, b) => a.order - b.order)
                    .map((item) => (
                      <li key={item.id}>
                        <span>{getActivityById(item.activityId)?.title ?? item.activityId}</span>
                        <span>{item.durationMinutes} min</span>
                      </li>
                    ))}
                </ul>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="share-map">
        <h2>{UI.hallOverview}</h2>
        <HallCanvas
          session={guestSession}
          hallMode="floor"
          placeModeItemId={null}
          selectedItemId={null}
          viewZoom={1}
          onPlaceAt={() => {}}
          onChipClick={() => {}}
          onRemovePlacement={() => {}}
        />
      </section>

      {pendingRun !== null && (
        <ReplaceDraftConfirm
          onCancel={() => setPendingRun(null)}
          onConfirm={() => {
            const run = pendingRun
            setPendingRun(null)
            onSave(run, guestSession)
          }}
        />
      )}
      {guestView === 'forrad' && (
        <ForradslistaSheet
          readOnly
          rows={aggregateStationEquipment(listSessionItems(guestSession))}
          eligibleSuggestedCount={0}
          onClose={() => setGuestView('none')}
          onPointAtApplyAll={() => {}}
        />
      )}
      {pp.armed && createPortal(<PassPrint session={guestSession} />, document.body)}
    </div>
  )
}
