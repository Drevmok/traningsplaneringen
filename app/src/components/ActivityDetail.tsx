import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  BLOCK_LABELS,
  stationEquipmentLabelText,
  SLICE_NUMBER,
  UI,
} from '../data/blockMeta'
import {
  getEquipmentPiece,
} from '../data/equipmentPieces'
import { useBodyScrollLock } from '../lib/bodyScrollLock'
import {
  isTipDismissed,
  TIP_EXPERIENCED_SAFETY,
  TIP_STATION_COMPOSE,
  type CoachTipsStateV1,
} from '../lib/coachTips'
import { CoachTipStrip } from './CoachTipStrip'
import { VisualIcon } from '../icons'
import { EquipmentIcon } from './equipmentMark'
import { StationSketch } from './StationSketch'
import { hasPilotPiece, showInline3d } from '../lib/station3d/pilot'
import { webglAvailable } from '../lib/station3d/webgl'
import { layoutForStation } from '../data/stationLayout'
import { floorTip, validateActivityTip } from '../data/activityTips'
import { getActivityById } from '../data/seedActivities'
import type { Activity, StationEquipmentSlot } from '../types'
import { SourceLine } from './SourceLine'
import { detailCoachMeta } from '../lib/source'
import { howToSteps, waitingLine } from '../lib/waitingLine'

interface Props {
  activity: Activity
  onAdd?: (duration: number) => void
  onClose: () => void
  /** Hall board: hide add actions; keep experienced warning */
  readOnly?: boolean
  tips?: CoachTipsStateV1
  onDismissTip?: (tipId: string) => void
  /**
   * Slice 13 — hall detail only.
   * undefined = unset (may show seed förslag);
   * [] = coach cleared;
   * non-empty = saved recipe.
   * Omit entirely when not from hall compose path.
   */
  stationEquipment?: StationEquipmentSlot[]
  /** When true, Redskap section + Redigera redskap are shown (hall detail). */
  showStationEquipment?: boolean
  onEditEquipment?: () => void
  onUseSuggestedEquipment?: (slots: StationEquipmentSlot[]) => void
  /** Slice 30 (D1) — shown with the review hint on own drills that need it. */
  onMarkReviewed?: () => void
  /** Slice 30 (D1) — Golvklart: hide Källa + Behöver granskas. */
  floor?: boolean
  /** Slice 32 — admin mode, bank rows only: badges in the heading + the admin actions. */
  adminBadges?: ReactNode
  adminSlot?: ReactNode
  /** Slice 77 (D1) — Redigera redskap is open on top: the inline 3D box rests so only one WebGL context lives. */
  covered?: boolean
}

const EMPTY_SLOTS: StationEquipmentSlot[] = []

export function ActivityDetail({
  activity,
  onAdd,
  onClose,
  readOnly = false,
  tips,
  onDismissTip,
  stationEquipment,
  showStationEquipment = false,
  onEditEquipment,
  onUseSuggestedEquipment,
  covered,
  onMarkReviewed,
  floor = false,
  adminBadges,
  adminSlot,
}: Props) {
  const [editingDuration, setEditingDuration] = useState(false)
  const [duration, setDuration] = useState(activity.durationMinutesDefault)
  /** Slice 76 (A1/E1): the 3D box replaces the sketch (not in Golvklart). mod: null = chunk loading, false = chunk failed. At most one WebGL context: the box unmounts while `full` is open. */
  const [mod, setMod] = useState<typeof import('./Station3DSheet') | null | false>(null)
  const [full, setFull] = useState(false)
  const [failedKey, setFailedKey] = useState<string | null>(null)
  const resetRef = useRef<() => void>(() => {})

  useBodyScrollLock(true)

  const suggested = activity.defaultStationEquipment
  const tip = floorTip(activity)
  const waiting = waitingLine(activity.howTo)
  const tipIssues = validateActivityTip(activity)
  const equipmentUnset = stationEquipment === undefined
  const equipmentList =
    stationEquipment !== undefined ? stationEquipment : undefined
  const showSuggested =
    showStationEquipment &&
    equipmentUnset &&
    Array.isArray(suggested) &&
    suggested.length > 0
  const showEmpty =
    showStationEquipment &&
    !showSuggested &&
    (equipmentList === undefined || equipmentList.length === 0)
  const showSavedList =
    showStationEquipment &&
    equipmentList !== undefined &&
    equipmentList.length > 0
  const coachMeta = detailCoachMeta(activity, floor)
  const needsReview = coachMeta.showReview
  const builtOn = activity.progressionOf ? getActivityById(activity.progressionOf) : undefined
  const easierOf = activity.regressionOf ? getActivityById(activity.regressionOf) : undefined
  const sketchSlots =
    stationEquipment !== undefined
      ? stationEquipment
      : activity.defaultStationEquipment ?? EMPTY_SLOTS
  const show3d = showInline3d(floor, sketchSlots, !floor && hasPilotPiece(sketchSlots) && webglAvailable())
  const slotKey = activity.id + JSON.stringify(sketchSlots)
  const inlineFailed = failedKey === slotKey
  useEffect(() => {
    if (!show3d || mod !== null) return
    let on = true
    import('./Station3DSheet').then(
      (m) => on && setMod(m),
      () => on && setMod(false),
    )
    return () => {
      on = false
    }
  }, [show3d, mod])

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal activity-detail">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label={readOnly ? UI.hallDetailCloseAria : UI.close}
          title={readOnly ? UI.hallDetailClose : UI.close}
        >
          ×
        </button>
        <VisualIcon
          visualKey={activity.visualKey}
          blockType={activity.blockType}
          size="detail"
          className="detail-visual"
        />
        <h2>
          {activity.title}
          {activity.stub && <span className="stub-badge">{UI.stub}</span>}
          {activity.experiencedCoachOnly && (
            <span className="experienced-badge">{UI.experiencedCoach}</span>
          )}
          {needsReview && <span className="review-badge">{UI.ownNeedsReview}</span>}
          {adminBadges}
        </h2>
        <p className="detail-meta">
          {BLOCK_LABELS[activity.blockType]} · {activity.durationMinutesDefault}{' '}
          min
        </p>
        {show3d && mod !== false && !inlineFailed ? (
          <>
            {mod && !full && !covered ? (
              <mod.InlineStation3D slots={sketchSlots} layout={layoutForStation(activity, stationEquipment)} ui={UI} v={SLICE_NUMBER} resetRef={resetRef} onFailed={() => setFailedKey(slotKey)} />
            ) : (
              <div className="view3d-inline">{!mod && <p className="view3d-inline-status" role="status">{UI.view3dLoading}</p>}</div>
            )}
            <div className="view3d-inline-actions">
              <button type="button" className="btn-secondary" disabled={!mod || full} onClick={() => setFull(true)}>
                {UI.view3dFullscreen}
              </button>
              <button type="button" className="btn-secondary" disabled={full} onClick={() => resetRef.current()}>
                {UI.view3dReset}
              </button>
            </div>
            <p className="muted">{UI.view3dHintInline}</p>
          </>
        ) : (
          <>
            {sketchSlots.length > 0 && <StationSketch slots={sketchSlots} layout={layoutForStation(activity, stationEquipment)} />}
            {show3d && (
              <p className="muted view3d-inline-actions" role="status">
                {UI.view3dFailed}
                <button type="button" className="btn-secondary" onClick={() => { setFailedKey(null); if (mod === false) setMod(null) }}>{UI.view3dRetry}</button>
              </p>
            )}
          </>
        )}

        {needsReview && onMarkReviewed && (
          <div className="review-hint">
            <p>{UI.ownNeedsReviewHint}</p>
            <button
              type="button"
              className="btn-secondary"
              aria-label={UI.ownMarkReviewedAria.replace('{title}', activity.title)}
              onClick={onMarkReviewed}
            >
              {UI.ownMarkReviewed}
            </button>
          </div>
        )}

        {activity.experiencedCoachOnly && (
          <div className="experienced-warning" role="alert">
            <strong>{UI.experiencedCoach}</strong>
            <p>{UI.experiencedCoachWarning}</p>
          </div>
        )}

        {activity.experiencedCoachOnly &&
          tips &&
          onDismissTip &&
          !isTipDismissed(tips, TIP_EXPERIENCED_SAFETY) && (
            <CoachTipStrip
              tipId={TIP_EXPERIENCED_SAFETY}
              className="experienced-coach-tip"
              text={UI.tipExperiencedSafety}
              leadStrong="Erfaren"
              onDismiss={onDismissTip}
            />
          )}

        {tipIssues.length > 0 && (
          <p className="activity-tip-invalid" role="alert">
            {UI.tipIncomplete} {tipIssues.map((issue) => issue.message).join(' ')}
          </p>
        )}

        <section>
          <h3>{UI.why}</h3>
          <p>{activity.summary}</p>
        </section>
        <section>
          <h3>{UI.howTo}</h3>
          <p className="howto-steps">{howToSteps(activity.howTo)}</p>
          {waiting && <p className="howto-waiting">{waiting}</p>}
        </section>
        <section>
          <h3>{UI.watchFor}</h3>
          <p>{activity.watchFor || '—'}</p>
        </section>
        {tip.safety && (
          <section>
            <h3>{UI.safety}</h3>
            <p>{tip.safety}</p>
          </section>
        )}

        {(builtOn || easierOf) && (
          <div className="detail-links">
            {builtOn && (
              <p className="detail-link-line">
                {UI.progressionOfLabel}: {builtOn.title}
              </p>
            )}
            {easierOf && (
              <p className="detail-link-line">
                {UI.regressionOfLabel}: {easierOf.title}
              </p>
            )}
          </div>
        )}
        {coachMeta.showSource && <SourceLine source={activity.source} />}
        {adminSlot}

        {showStationEquipment && (
          <section className="station-equipment-section">
            <h3>{UI.stationEquipmentHeading}</h3>

            {showSuggested && suggested && (
              <div className="station-equipment-suggested">
                <p className="station-equipment-suggested-label">
                  {UI.stationEquipmentSuggested}
                </p>
                <ul className="station-equipment-list">
                  {suggested.map((s) => {
                    const piece = getEquipmentPiece(s.pieceId)
                    const label = piece?.labelSv ?? s.pieceId
                    return (
                      <li key={s.pieceId} className="station-equipment-item">
                        <EquipmentIcon pieceId={s.pieceId} />
                        <span>{stationEquipmentLabelText(label, s.count)}</span>
                      </li>
                    )
                  })}
                </ul>
                {onUseSuggestedEquipment && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onUseSuggestedEquipment(suggested)}
                  >
                    {UI.stationEquipmentUseSuggested}
                  </button>
                )}
              </div>
            )}

            {showSavedList && equipmentList && (
              <ul className="station-equipment-list">
                {equipmentList.map((s) => {
                  const piece = getEquipmentPiece(s.pieceId)
                  const label = piece?.labelSv ?? s.pieceId
                  return (
                    <li key={s.pieceId} className="station-equipment-item">
                      <EquipmentIcon pieceId={s.pieceId} />
                      <span>{stationEquipmentLabelText(label, s.count)}</span>
                    </li>
                  )
                })}
              </ul>
            )}

            {showEmpty && (
              <div className="station-equipment-empty">
                <p>{UI.stationEquipmentEmpty}</p>
                <p className="muted">{UI.stationEquipmentEmptyHint}</p>
              </div>
            )}

            {onEditEquipment && (
              <div className="station-equipment-actions">
                <button
                  type="button"
                  className="btn-primary"
                  aria-label={UI.stationEquipmentEditAria}
                  onClick={onEditEquipment}
                >
                  {UI.stationEquipmentEdit}
                </button>
              </div>
            )}

            {tips &&
              onDismissTip &&
              !isTipDismissed(tips, TIP_STATION_COMPOSE) && (
                <CoachTipStrip
                  tipId={TIP_STATION_COMPOSE}
                  className="station-compose-coach-tip"
                  text={UI.tipStationCompose}
                  onDismiss={onDismissTip}
                />
              )}
          </section>
        )}

        {!readOnly && onAdd && (
          editingDuration ? (
            <div className="duration-edit">
              <label>
                Tid (min)
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                />
              </label>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onAdd(duration)}
              >
                Lägg till med {duration} min
              </button>
            </div>
          ) : (
            <div className="modal-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onAdd(activity.durationMinutesDefault)}
              >
                {UI.addToBlock}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setEditingDuration(true)}
              >
                {UI.addAndEditDuration}
              </button>
            </div>
          )
        )}
      </div>
      {full && mod &&
        createPortal(
          <mod.default slots={sketchSlots} layout={layoutForStation(activity, stationEquipment)} ui={UI} v={SLICE_NUMBER} onClose={() => setFull(false)} />,
          document.body,
        )}
    </div>
  )
}
