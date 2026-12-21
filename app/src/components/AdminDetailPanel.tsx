import { useEffect, useState } from 'react'
import { UI } from '../data/blockMeta'
import { lastChangedText } from '../lib/admin/adminFormat'
import { refreshAdminRow } from '../lib/admin/adminBank'
import { approveRow, hideRow, markRowReviewed, unhideRow, type WriteResult } from '../lib/admin/bankWrite'
import { useAdminBank, useOnline } from '../lib/admin/useAdmin'
import { AdminHideConfirm } from './AdminHideConfirm'

interface Props {
  id: string
  onToast: (text: string) => void
  onEdit: () => void
  onArrange?: () => void
}

/**
 * Slice 32 — screen-spec §5, admin mode only, bank rows only.
 * pending: Godkänn · Ändra i banken · Dölj för alla (Slice 47 D2: every admin, the author too) — published: Ändra i banken · Dölj för alla — hidden: Visa igen · Ändra i banken.
 * Slice 78 (A1): Teknik rows with equipment also show «Arrangera station».
 */
export function AdminDetailPanel({ id, onToast, onEdit, onArrange }: Props) {
  const bank = useAdminBank()
  const online = useOnline()
  const entry = bank.byId.get(id)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<'conflict' | 'failed' | null>(null)
  const [confirmHide, setConfirmHide] = useState(false)
  // Opening the detail re-reads this row and its version (C1: reopen after a conflict works).
  useEffect(() => {
    if (online) void refreshAdminRow(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  if (!entry) return null
  const disabled = !online || busy

  async function run(action: () => Promise<WriteResult>, toast: string) {
    setBusy(true)
    setError(null)
    const result = await action()
    setBusy(false)
    if (result === 'ok') onToast(toast)
    else if (result === 'conflict') setError('conflict')
    else if (result === 'failed') setError('failed')
    // 'offline': buttons are disabled with adminOffline; nothing queued.
  }

  const current = entry
  const canArrange = Boolean(
    onArrange &&
      current.activity.blockType === 'techniques' &&
      (current.activity.defaultStationEquipment?.length ?? 0) > 0,
  )

  return (
    <div className="admin-detail">
      {current.needsReview && (
        <div className="review-hint">
          <p>{UI.adminReviewHint}</p>
          <button
            type="button"
            className="btn-secondary"
            disabled={disabled}
            aria-label={UI.ownMarkReviewedAria.replace('{title}', current.activity.title)}
            onClick={() => void run(() => markRowReviewed(current), UI.ownReviewedToast)}
          >
            {UI.ownMarkReviewed}
          </button>
        </div>
      )}
      {!online && <p className="admin-offline muted">{UI.adminOffline}</p>}
      <div className="modal-actions admin-actions">
        {current.status === 'pending' && (
          <>
            <button type="button" className="btn-primary" disabled={disabled} onClick={() => void run(() => approveRow(current), UI.adminApproved)}>
              {UI.adminApprove}
            </button>
            {canArrange && (
              <button type="button" className="btn-secondary" disabled={disabled} onClick={onArrange}>
                {UI.adminArrangeStation}
              </button>
            )}
            <button type="button" className="btn-secondary" disabled={disabled} onClick={onEdit}>
              {UI.adminEdit}
            </button>
            <button type="button" className="btn-secondary" disabled={disabled} onClick={() => setConfirmHide(true)}>
              {UI.adminHide}
            </button>
          </>
        )}
        {current.status === 'published' && (
          <>
            {canArrange && (
              <button type="button" className="btn-secondary" disabled={disabled} onClick={onArrange}>
                {UI.adminArrangeStation}
              </button>
            )}
            <button type="button" className="btn-secondary" disabled={disabled} onClick={onEdit}>
              {UI.adminEdit}
            </button>
            <button type="button" className="btn-secondary" disabled={disabled} onClick={() => setConfirmHide(true)}>
              {UI.adminHide}
            </button>
          </>
        )}
        {current.status === 'hidden' && (
          <>
            <button type="button" className="btn-secondary" disabled={disabled} onClick={() => void run(() => unhideRow(current), UI.adminUnhidden)}>
              {UI.adminUnhide}
            </button>
            {canArrange && (
              <button type="button" className="btn-secondary" disabled={disabled} onClick={onArrange}>
                {UI.adminArrangeStation}
              </button>
            )}
            <button type="button" className="btn-secondary" disabled={disabled} onClick={onEdit}>
              {UI.adminEdit}
            </button>
          </>
        )}
      </div>
      {error && (
        <p className="admin-error" role="alert">
          {error === 'conflict' ? UI.adminSaveConflict : UI.adminSaveFailed}
        </p>
      )}
      <p className="admin-last-changed muted">{lastChangedText(current.updatedAt, current.updatedBy)}</p>
      {confirmHide && (
        <AdminHideConfirm
          id={current.activity.id}
          title={current.activity.title}
          onCancel={() => setConfirmHide(false)}
          onConfirm={() => {
            setConfirmHide(false)
            void run(() => hideRow(current), UI.adminHidden)
          }}
        />
      )}
    </div>
  )
}

// Slice 36: the club-mall admin UI rides in this lazy admin chunk (one chunk fewer).
export { default as ClubAdminSection } from './ClubAdminSection'
export { default as ClubPublishDialog } from './ClubPublishDialog'
