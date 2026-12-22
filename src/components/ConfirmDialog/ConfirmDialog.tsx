import { useEffect, useId, useState } from "react";
import { Button, Modal, color, font, radius, space } from "../../design-system";

export interface ConfirmDialogProps {
  open: boolean;
  /** Shown in the title and permanence warning (spec R2). */
  collectionName: string;
  /** Cancel or any dismissal — always safe (spec R3). */
  onCancel: () => void;
  /** Async delete. Rejection keeps the dialog open in an error state (spec R4/R5). */
  onConfirm: () => Promise<void>;
  /** Called after a successful confirm, once the dialog is closed (spec R6).
   *  Caller contract (a11y): the control that opened the dialog must stay in
   *  the DOM until the dialog is fully closed so focus can return to it; if
   *  the deleted row is unmounted, the caller must move focus deliberately
   *  (e.g. to the list heading). */
  onDeleted?: () => void;
}

/** Accessible confirmation dialog for irreversible actions (spec:
 *  docs/spec-delete-confirm.md). Composes Modal + Button + tokens. */
export function ConfirmDialog({
  open,
  collectionName,
  onCancel,
  onConfirm,
  onDeleted,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const titleId = useId();

  // F10: a dialog closed mid-flight must not reopen still busy or showing a
  // stale error. Reset on open, not on close — resetting on close would run
  // state updates in the same commit where Modal restores trigger focus.
  useEffect(() => {
    if (open) {
      setBusy(false);
      setFailed(false);
    }
  }, [open]);
  const descId = useId();

  const dismiss = () => {
    if (busy) return;
    setFailed(false);
    onCancel();
  };

  const confirm = () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    onConfirm().then(
      () => {
        setBusy(false);
        onDeleted?.();
      },
      () => {
        setBusy(false);
        setFailed(true);
      },
    );
  };

  return (
    <Modal
      open={open}
      onClose={dismiss}
      labelledBy={titleId}
      describedBy={descId}
      dismissable={!busy}
    >
      <h2
        id={titleId}
        style={{
          fontFamily: font.body,
          fontSize: font.sizeLg,
          fontWeight: font.weightBold,
          color: color.textPrimary,
          margin: `0 0 ${space.sm}px`,
        }}
      >
        Delete “{collectionName}”?
      </h2>
      <p
        id={descId}
        style={{
          fontFamily: font.body,
          fontSize: font.sizeMd,
          color: color.textSecondary,
          margin: `0 0 ${space.md}px`,
        }}
      >
        This will permanently delete this collection and remove its photo
        assignments. This action can’t be undone.
      </p>
      {failed && (
        <div
          role="alert"
          style={{
            fontFamily: font.body,
            fontSize: font.sizeMd,
            color: color.danger,
            backgroundColor: color.dangerSurface,
            border: `1px solid ${color.dangerBorder}`,
            borderRadius: radius.control,
            padding: `${space.sm}px ${space.md}px`,
            marginBottom: space.md,
          }}
        >
          The collection couldn’t be deleted. Check your connection and try again.
        </div>
      )}
      {/* F3: role="status" announces "Deleting…" via polite live region on
          insertion; aria-describedby stays on the permanence warning so
          re-announcements do not duplicate the description. */}
      {busy && (
        <p
          role="status"
          style={{
            fontFamily: font.body,
            fontSize: font.sizeMd,
            color: color.textSecondary,
            margin: `0 0 ${space.md}px`,
          }}
        >
          Deleting collection…
        </p>
      )}
      {/* F1: Cancel MUST stay first in DOM order — Modal focuses the first
          focusable element, and APG wants the least-destructive control
          focused. Guarded by the AC6 focus test; explicit initialFocusRef
          would need forwardRef on Button (design-system change). */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: space.sm }}>
        {/* E1: aria-disabled (not disabled) keeps both controls in the focus
            trap during busy — with real `disabled`, no focusable element
            remains inside the dialog and Tab escapes to the page. */}
        <Button
          variant="secondary"
          onClick={dismiss}
          aria-disabled={busy}
          style={busy ? { opacity: 0.6, cursor: "not-allowed" } : undefined}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={confirm}
          aria-disabled={busy}
          style={busy ? { opacity: 0.6, cursor: "not-allowed" } : undefined}
        >
          Delete collection
        </Button>
      </div>
    </Modal>
  );
}
