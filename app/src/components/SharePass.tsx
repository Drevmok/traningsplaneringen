import { useState } from 'react'
import { createPortal } from 'react-dom'
import { BLOCK_LABELS, BLOCK_ORDER, UI } from '../data/blockMeta'
import { getActivityById } from '../data/seedActivities'
import { usePassPrint } from '../lib/bodyPrint'
import { unlockRunSignal } from '../lib/runSignal'
import { hasDraft } from '../lib/session'
import { countSessionItems } from '../lib/hall'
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

interface Props {
  session: Session
  onSave: (run: boolean) => void
  onRun: () => void
}

export function SharePass({ session, onSave, onRun }: Props) {
  const cards = stationCards(session)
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
    else onSave(run)
  }

  if (guestView === 'floor') {
    return (
      <HallBoard
        sharedGuest
        initialFloor
        session={session}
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
        <h1>{session.title}</h1>
        <p>{session.totalMinutes} min</p>
      </header>
      <div className="share-actions no-print">
        <button
          type="button"
          className="btn-primary"
          disabled={countSessionItems(session) < 1}
          aria-label={UI.runPassAria}
          onClick={() => {
            unlockRunSignal()
            enterPresentation()
            onRun()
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

      <HandoverCard session={session} />

      <section>
        <h2>{UI.sessionBuilder}</h2>
        <ol className="pass-timeline">
          {BLOCK_ORDER.map((type) => {
            const block = session.blocks.find((b) => b.type === type)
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
          session={session}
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
            onSave(run)
          }}
        />
      )}
      {guestView === 'forrad' && (
        <ForradslistaSheet
          readOnly
          rows={aggregateStationEquipment(listSessionItems(session))}
          eligibleSuggestedCount={0}
          onClose={() => setGuestView('none')}
          onPointAtApplyAll={() => {}}
        />
      )}
      {pp.armed && createPortal(<PassPrint session={session} />, document.body)}
    </div>
  )
}
