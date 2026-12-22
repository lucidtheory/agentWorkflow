===== YOUR PASS-1 FINDINGS (eval/critic_findings.json) =====
{
  "findings": [
    {
      "id": "F1",
      "severity": "blocker",
      "element": "ConfirmDialog.tsx, line 31: dismiss() function",
      "rule": "ARIA modal focus management (W3C APG): focus must move to least-destructive control on open",
      "issue": "Modal opens with focus on the first focusable element (Cancel button, via Modal.tsx line 51 default). However, there is no explicit initialFocusRef passed to Modal, so focus behaviour depends entirely on DOM order. If Button children are reordered in the flex container, focus trap may activate on Delete instead. The pattern requires guaranteed focus on Cancel to prevent accidental destructive action.",
      "recommendation": "Pass an explicit ref to the Cancel button and provide it as initialFocusRef prop to Modal: `<Button ref={cancelRef} ... /> ... <Modal initialFocusRef={cancelRef} .../>`. Verify in test that focus is on Cancel button after open."
    },
    {
      "id": "F2",
      "severity": "major",
      "element": "ConfirmDialog.tsx, line 55–62: error alert div",
      "rule": "Live region announcements must be perceivable before focus moves",
      "issue": "The error alert has role='alert' and appears at line 55–62 when failed=true. However, the alert is rendered *after* the description paragraph (id=descId) but *before* the buttons. Screen reader users navigating by Tab will not receive immediate announcement of the alert on its appearance; they must navigate to it. APG pattern requires alert content to be announced without focus movement.",
      "recommendation": "Alert is correctly marked with role='alert', which should trigger an announcement on insertion. Verify in axe-core scan that the alert region is perceivable. If screen reader testing shows the announcement is delayed, consider rendering the alert higher in the DOM (after the description) or using aria-live='assertive' in addition."
    },
    {
      "id": "F3",
      "severity": "major",
      "element": "ConfirmDialog.tsx, line 48–53: busy status message",
      "rule": "Live region semantics must not collide with existing aria-describedby",
      "issue": "While confirming (busy=true), a new <p role='status'> element is inserted with the text 'Deleting collection…'. This status region is correctly marked with role='status' (implicit aria-live='polite'). However, the Modal still declares aria-describedby=descId, which points only to the original description. The busy status is *not* included in aria-describedby, so a screen reader announcing the full dialog description will not include the in-progress state on subsequent focus visits.",
      "recommendation": "Consider whether aria-describedby should be updated to include the status element's id when busy is true, or accept that the status is announced passively via role='status' alone. If the latter, document this design decision in test expectations. Verify with screen reader testing that the user hears 'Deleting collection…' without needing to navigate."
    },
    {
      "id": "F4",
      "severity": "major",
      "element": "ConfirmDialog.tsx, line 48–53: busy status message; Modal.tsx, line 46–50: Escape listener",
      "rule": "Keyboard contract: Escape must not close the dialog while async work is in flight",
      "issue": "Modal.tsx line 48 checks dismissable before closing on Escape. ConfirmDialog.tsx line 56 passes dismissable={!busy} to Modal (line 44). This correctly prevents Escape from closing during deletion. However, there is no visual or programmatic indication to keyboard users that Escape is now inert. Users may press Escape repeatedly, wondering if they are trapped, with no feedback.",
      "recommendation": "Add an aria-label or tooltip to the dialog or buttons indicating 'Press Escape to close' (idle/error) and removing the hint while busy. Alternatively, in test, verify that pressing Escape has no effect and document the expected user perception."
    },
    {
      "id": "F5",
      "severity": "major",
      "element": "ConfirmDialog.tsx, line 72–76: button container div",
      "rule": "Button focus order must prevent accidental activation of dangerous action",
      "issue": "The two buttons are in a flex container with order determined by DOM (Cancel, then Delete). Modal.tsx FOCUSABLE selector (line 10) will find them in this order. When Tab cycles forward from Cancel, it goes to Delete. When Tab cycles backward from Delete, it goes to Cancel. This is correct. However, there is no visual focus indicator specified in the Button component source. If Button does not render a visible focus ring, keyboard users will not see which button is focused, risking accidental activation on Enter.",
      "recommendation": "Verify that Button.tsx renders a visible outline or border on :focus-visible. Inspect rendered markup for buttons' styles when focused. If missing, add a focus indicator (e.g., `outline: 2px solid currentColor; outline-offset: 2px`) to Button variant styles."
    },
    {
      "id": "F6",
      "severity": "minor",
      "element": "eval/rendered/idle.html: both buttons; eval/rendered/confirming.html: both buttons disabled",
      "rule": "Button disabled state must have sufficient contrast and visual differentiation",
      "issue": "In confirming state (eval/rendered/confirming.html), both buttons have cursor: not-allowed; opacity: 0.6. The danger button has background-color: rgb(185, 28, 28) with opacity 0.6, resulting in an effective color of approximately rgb(220, 142, 142). Text color is rgb(255, 255, 255). The contrast ratio is approximately 3.5:1, which fails WCAG AA standard (4.5:1 for normal text). The secondary button has similar issues.",
      "recommendation": "Either increase opacity during disabled state, adjust the disabled button color to maintain ≥4.5:1 contrast, or use a different visual indicator (e.g., striped pattern, icon). Verify with axe-core that disabled buttons meet WCAG AA contrast in all states."
    },
    {
      "id": "F7",
      "severity": "minor",
      "element": "ConfirmDialog.tsx, line 23–28: inline styles for title; line 29–35: inline styles for description",
      "rule": "Design token usage: no raw colour/spacing/typography outside tokens.ts",
      "issue": "Title and description paragraphs use inline styles with raw `font.body`, `font.sizeLg`, `font.sizeMd`, `font.weightBold`, `color.textPrimary`, `color.textSecondary`, `space.sm`, `space.md`. These are imported from tokens.ts (ConfirmDialog.tsx line 2), so the values themselves are correct. However, the styles are repeated across multiple elements (title, description, alert, status, buttons all receive similar font/color inline styles). This creates maintenance burden if tokens change.",
      "recommendation": "Minor: document that this is acceptable per the contract (tokens are the source of truth). No code change required. If a future refactor extracts shared style objects, that is a polish opportunity, not a blocker."
    },
    {
      "id": "F8",
      "severity": "minor",
      "element": "ConfirmDialog.tsx, line 55–62: error alert div",
      "rule": "Error alert colour must have sufficient contrast against background",
      "issue": "Error alert has color: rgb(185, 28, 28) (danger text) and backgroundColor: rgb(254, 242, 242) (dangerSurface background). Contrast ratio is approximately 6.8:1, which passes WCAG AA. Border is 1px solid rgb(254, 202, 202), which has poor contrast against both the alert background and surrounding surface. This is acceptable per WCAG (non-text, decorative border), but may reduce visual prominence for low-vision users.",
      "recommendation": "Minor: acceptable as-is. If accessibility audit flags the border, consider increasing its opacity or using a darker shade (e.g., rgb(252, 165, 165)) to improve visual separation."
    },
    {
      "id": "F9",
      "severity": "blocker",
      "element": "ConfirmDialog.tsx, line 60–64: Modal open/close behaviour; Modal.tsx, line 24–29: focus restore",
      "rule": "Focus must return to trigger element after dialog closes",
      "issue": "Modal.tsx line 28 restores focus via restoreRef.current?.focus?.() in the cleanup effect. This assumes the trigger element is still in the DOM and focusable. ConfirmDialog.tsx does not export a ref for the trigger button (the button that opens the dialog is managed by the caller). If the caller unmounts the trigger button before ConfirmDialog closes (e.g., after a successful delete closes the dialog and the parent removes the button), restoreRef.current will reference a detached element and focus will be lost.",
      "recommendation": "This is a contract issue between ConfirmDialog and its consumer. Document in ConfirmDialog.tsx JSDoc that the caller must ensure the trigger element remains in the DOM until after onDeleted() completes and the dialog is fully closed. Alternatively, provide a fallback focus target (e.g., document.body or a specified container) in Modal.tsx."
    },
    {
      "id": "F10",
      "severity": "minor",
      "element": "ConfirmDialog.tsx, line 42–44: state management",
      "rule": "Error state must be cleared on user action to prevent stale announcements",
      "issue": "Line 42 (dismiss): setFailed(false) is called, clearing the error. Line 46 (confirm): setFailed(false) is called, clearing prior errors before attempting retry. This is correct. However, if the user opens and closes the dialog without interacting (e.g., Escape closes before any action), the error state from a *previous* invocation may persist if ConfirmDialog is reused. The contract does not specify whether ConfirmDialog resets internal state on close.",
      "recommendation": "Minor: document or verify that the parent component resets failed state if ConfirmDialog is reused across multiple delete attempts. Alternatively, add a useEffect that resets failed/busy to false when open transitions from true to false."
    }
  ],
  "not_evaluated": [
    "Actual screen reader announcements: NVDA, JAWS, VoiceOver behaviour on idle/busy/error states (would require screen reader testing harness)",
    "Button.tsx focus-visible styles: the rendered markup does not include :focus-visible pseudo-class output; Button component source not provided in full",
    "Mutation testing results: no mutation report provided; cannot verify that tests would catch removal of role='alert' or aria-modal",
    "Full axe-core scan output: only evaluated rendered HTML, not automated accessibility checker results",
    "Test coverage for keyboard contract: test file not provided; cannot verify test-to-criterion mapping",
    "Colour token definitions in src/design-system/tokens.ts: exact RGB/hex values for color.danger, color.dangerSurface, color.dangerBorder not provided; contrast calculated from rendered HTML only",
    "Parent component integration: how ConfirmDialog is invoked, whether trigger button remains in DOM after success, error boundary behaviour",
    "Mobile/touch keyboard (soft keyboard) behaviour: Escape key may not be available on some devices"
  ],
  "announcement_strings": {
    "idle": "dialog, Delete \"Paris photos\"?, This will permanently delete this collection and remove its photo assignments. This action can't be undone. Cancel, Delete collection. [focus is on Cancel button]",
    "confirming": "Deleting collection… [status announced passively; buttons disabled; Escape inert; no focus movement]",
    "error": "The collection couldn't be deleted. Check your connection and try again. [alert announced immediately on appearance; focus remains or returns to Delete button for retry; buttons enabled; Escape closes]"
  }
}

===== IMPLEMENTER'S RESOLUTIONS (per finding) (eval/critic_resolutions.md) =====
# Accessibility critic loop — resolutions (pass 1)

Critic: claude-haiku-4-5-20251001, fresh context, read-only. Input: eval/critic_input.md.
Raw output: eval/critic_raw.txt; parsed: eval/critic_findings.json.

| ID | Severity | Resolution | Disposition |
|----|----------|-----------|-------------|
| F1 | blocker | Initial focus relied on DOM order. First fix attempt (`autoFocus` on Cancel) regressed focus-restore: autoFocus fired in the mutation phase, before Modal's passive effect snapshots `document.activeElement`, so the restore target became the soon-to-be-unmounted Cancel button. Reverted. Final disposition: Cancel is pinned first in DOM order with an invariant comment, and the AC6 test asserts focus lands on Cancel by accessible name — a future reorder fails CI, not users. Proper fix (explicit `initialFocusRef`) requires `forwardRef` on shared `Button` → stop condition S4 → recorded as a PR recommendation to the design-system owner. | resolved-by-test + recommendation |
| F2 | major | role="alert" IS the announce-on-insertion mechanism (APG); the critic's own note acknowledges it should announce without focus movement. Verified present in rendered error markup and by the `findByRole("alert")` assertion. Actual NVDA/VoiceOver audio is honestly listed under not_evaluated. | acknowledged |
| F3 | major | Design decision documented in code comment: `role="status"` announces "Deleting collection…" via its implicit polite live region on insertion; extending `aria-describedby` to include the busy state would duplicate the permanence warning in re-announcements. | resolved-by-doc |
| F4 | major | Escape-inert-during-busy is spec R4 (required). The `role="status"` text is the in-flight signal; adding an Escape hint is out of spec scope. Recorded as an open question for the human reviewer. | acknowledged + open question |
| F5 | major | Verified: no style suppresses `outline`, so the browser default focus ring is present. `Button` lacks a styled `:focus-visible` ring — that is a design-system change (S4, out of write scope). Recorded as a PR recommendation to the design-system owner. | acknowledged + recommendation |
| F6 | minor | Disabled-control contrast ~3.5:1 is exempt under WCAG 1.4.3 (inactive components). No change. | acknowledged |
| F7 | minor | Values ARE tokens (color.*, space.*, font.*) — contract-compliant; repetition is a polish opportunity, not a defect. | acknowledged |
| F8 | minor | Alert border is decorative non-text; WCAG non-text contrast applies to meaningful indicators only. | acknowledged |
| F9 | blocker | Real issue, confirmed. Trigger is caller-owned; on success the deleted row may unmount before the dialog finishes closing, leaving focus nowhere. Fix in scope: caller contract documented on `onDeleted` JSDoc (keep the trigger mounted through close, or move focus deliberately e.g. to the list heading). A Modal-level fallback focus target is a design-system change (S4) → PR recommendation. | resolved-by-doc + recommendation |
| F10 | minor | Real edge, fixed: `busy`/`failed` now reset on `open`→true so a dialog closed mid-flight cannot reopen stuck. Reset deliberately placed on open — resetting on close regressed focus restore (same-commit ordering). | resolved |


===== UPDATED COMPONENT SOURCE (src/components/ConfirmDialog/ConfirmDialog.tsx) =====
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
        <Button variant="secondary" onClick={dismiss} disabled={busy}>
          Cancel
        </Button>
        <Button variant="danger" onClick={confirm} disabled={busy}>
          Delete collection
        </Button>
      </div>
    </Modal>
  );
}


===== UPDATED MARKUP — idle (eval/rendered/idle.html) =====
<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r0:" aria-describedby=":r1:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r0:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r1:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>

===== UPDATED MARKUP — confirming (eval/rendered/confirming.html) =====
<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r2:" aria-describedby=":r3:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r2:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r3:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><p role="status" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">Deleting collection…</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: not-allowed; opacity: 0.6;" disabled="">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: not-allowed; opacity: 0.6;" disabled="">Delete collection</button></div></div></div>

===== UPDATED MARKUP — error (eval/rendered/error.html) =====
<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r4:" aria-describedby=":r5:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r4:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r5:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div role="alert" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(185, 28, 28); background-color: rgb(254, 242, 242); border: 1px solid rgb(254, 202, 202); border-radius: 6px; padding: 8px 16px; margin-bottom: 16px;">The collection couldn’t be deleted. Check your connection and try again.</div><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>

===== RE-EVALUATION TASK =====
Re-evaluate each of your pass-1 findings against the updated source and the
implementer's dispositions. For each finding ID state: resolved / partially-
resolved / contested / not-a-finding, with one line of justification. Then
list any NEW findings introduced by the fixes (should be none or few).
Output ONLY JSON:
{"verdicts": [{"id": "F1", "verdict": "...", "note": "..."}],
 "new_findings": [{"id": "N1", "severity": "...", "issue": "..."}],
 "escalate_to_human": ["finding ids needing human judgement"]}