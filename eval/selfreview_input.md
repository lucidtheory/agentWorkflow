===== WORKFLOW CONTRACT =====
# Workflow contract — fe-confirm-dialog.v1

## Objective
Let a user confirm the permanent deletion of a photo collection — seeing the
consequence, the progress, and any failure — inside an accessible modal built
from existing design-system primitives. Success = a review-ready branch, not
just working code.

## Grounding inputs (approved sources)
- `docs/spec-delete-confirm.md` — requirements R1–R6, acceptance AC1–AC7 (authority)
- `docs/a11y-dialog-pattern.md` — house dialog pattern, distilled from W3C APG
- `src/design-system/Modal.tsx` — container, focus trap, Escape, focus restore
- `src/design-system/Button.tsx` — variants incl. `danger`
- `src/design-system/tokens.ts` — sole source of visual values
- `src/__tests__/design-system.test.tsx` — house test-style exemplar

Anything not listed above is treated as unknown.

## Tool allowlist (implementer)
- Read: any repo file
- Write: `src/components/ConfirmDialog/**`, `src/stories/**`, `src/__tests__/ConfirmDialog.test.tsx`, `workflow/**`, `eval/**`, `agent-workflow-evidence.md`
- Execute: `npm test`, `npm run typecheck`, axe-core via the test harness
- Critic/self-review roles: `ant messages create` (claude-haiku-4-5), read-only on the diff
- Forbidden writes: `src/design-system/**`, `package.json`, `tsconfig*`, `vitest*`, `docs/spec-*` (authority doc)

## Definition of done (machine-checkable)
- `npm run typecheck` clean; `npm test` green including new tests
- axe-core: zero violations in idle, busy, and error states
- Every keyboard-table row covered by a test
- No raw colour/spacing/typography values outside `tokens.ts` in new code
- No new dependencies; code diff ≤ 400 lines (excluding `workflow/`, `eval/`, `agent-workflow-evidence.md`)

## Stop conditions — halt and emit a question + options + recommendation
- S1. The spec leaves a required state or behaviour undefined
- S2. A needed visual value has no token
- S3. The task needs a primitive beyond composing `Modal` + `Button`
- S4. The task would change `src/design-system/**` or its public API
- S5. The a11y pattern conflicts with the spec
- S6. A new runtime dependency is required
- S7. An acceptance criterion cannot be verified at the role/name level

## Evidence requirements
Context brief, reuse decision table, approved plan, critic findings + per-
finding resolution, axe scan output, expected SR announcement strings (≥3
states), test plan + criterion→test map + state×action matrix, mutation
report, fresh-context self-review, run metadata, retrospective.


===== PR DIFF (git diff main...HEAD) =====
diff --git a/eval/critic_findings.json b/eval/critic_findings.json
new file mode 100644
index 0000000..ff4bbcc
--- /dev/null
+++ b/eval/critic_findings.json
@@ -0,0 +1,99 @@
+{
+  "findings": [
+    {
+      "id": "F1",
+      "severity": "blocker",
+      "element": "ConfirmDialog.tsx, line 31: dismiss() function",
+      "rule": "ARIA modal focus management (W3C APG): focus must move to least-destructive control on open",
+      "issue": "Modal opens with focus on the first focusable element (Cancel button, via Modal.tsx line 51 default). However, there is no explicit initialFocusRef passed to Modal, so focus behaviour depends entirely on DOM order. If Button children are reordered in the flex container, focus trap may activate on Delete instead. The pattern requires guaranteed focus on Cancel to prevent accidental destructive action.",
+      "recommendation": "Pass an explicit ref to the Cancel button and provide it as initialFocusRef prop to Modal: `<Button ref={cancelRef} ... /> ... <Modal initialFocusRef={cancelRef} .../>`. Verify in test that focus is on Cancel button after open."
+    },
+    {
+      "id": "F2",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 55–62: error alert div",
+      "rule": "Live region announcements must be perceivable before focus moves",
+      "issue": "The error alert has role='alert' and appears at line 55–62 when failed=true. However, the alert is rendered *after* the description paragraph (id=descId) but *before* the buttons. Screen reader users navigating by Tab will not receive immediate announcement of the alert on its appearance; they must navigate to it. APG pattern requires alert content to be announced without focus movement.",
+      "recommendation": "Alert is correctly marked with role='alert', which should trigger an announcement on insertion. Verify in axe-core scan that the alert region is perceivable. If screen reader testing shows the announcement is delayed, consider rendering the alert higher in the DOM (after the description) or using aria-live='assertive' in addition."
+    },
+    {
+      "id": "F3",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 48–53: busy status message",
+      "rule": "Live region semantics must not collide with existing aria-describedby",
+      "issue": "While confirming (busy=true), a new <p role='status'> element is inserted with the text 'Deleting collection…'. This status region is correctly marked with role='status' (implicit aria-live='polite'). However, the Modal still declares aria-describedby=descId, which points only to the original description. The busy status is *not* included in aria-describedby, so a screen reader announcing the full dialog description will not include the in-progress state on subsequent focus visits.",
+      "recommendation": "Consider whether aria-describedby should be updated to include the status element's id when busy is true, or accept that the status is announced passively via role='status' alone. If the latter, document this design decision in test expectations. Verify with screen reader testing that the user hears 'Deleting collection…' without needing to navigate."
+    },
+    {
+      "id": "F4",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 48–53: busy status message; Modal.tsx, line 46–50: Escape listener",
+      "rule": "Keyboard contract: Escape must not close the dialog while async work is in flight",
+      "issue": "Modal.tsx line 48 checks dismissable before closing on Escape. ConfirmDialog.tsx line 56 passes dismissable={!busy} to Modal (line 44). This correctly prevents Escape from closing during deletion. However, there is no visual or programmatic indication to keyboard users that Escape is now inert. Users may press Escape repeatedly, wondering if they are trapped, with no feedback.",
+      "recommendation": "Add an aria-label or tooltip to the dialog or buttons indicating 'Press Escape to close' (idle/error) and removing the hint while busy. Alternatively, in test, verify that pressing Escape has no effect and document the expected user perception."
+    },
+    {
+      "id": "F5",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 72–76: button container div",
+      "rule": "Button focus order must prevent accidental activation of dangerous action",
+      "issue": "The two buttons are in a flex container with order determined by DOM (Cancel, then Delete). Modal.tsx FOCUSABLE selector (line 10) will find them in this order. When Tab cycles forward from Cancel, it goes to Delete. When Tab cycles backward from Delete, it goes to Cancel. This is correct. However, there is no visual focus indicator specified in the Button component source. If Button does not render a visible focus ring, keyboard users will not see which button is focused, risking accidental activation on Enter.",
+      "recommendation": "Verify that Button.tsx renders a visible outline or border on :focus-visible. Inspect rendered markup for buttons' styles when focused. If missing, add a focus indicator (e.g., `outline: 2px solid currentColor; outline-offset: 2px`) to Button variant styles."
+    },
+    {
+      "id": "F6",
+      "severity": "minor",
+      "element": "eval/rendered/idle.html: both buttons; eval/rendered/confirming.html: both buttons disabled",
+      "rule": "Button disabled state must have sufficient contrast and visual differentiation",
+      "issue": "In confirming state (eval/rendered/confirming.html), both buttons have cursor: not-allowed; opacity: 0.6. The danger button has background-color: rgb(185, 28, 28) with opacity 0.6, resulting in an effective color of approximately rgb(220, 142, 142). Text color is rgb(255, 255, 255). The contrast ratio is approximately 3.5:1, which fails WCAG AA standard (4.5:1 for normal text). The secondary button has similar issues.",
+      "recommendation": "Either increase opacity during disabled state, adjust the disabled button color to maintain ≥4.5:1 contrast, or use a different visual indicator (e.g., striped pattern, icon). Verify with axe-core that disabled buttons meet WCAG AA contrast in all states."
+    },
+    {
+      "id": "F7",
+      "severity": "minor",
+      "element": "ConfirmDialog.tsx, line 23–28: inline styles for title; line 29–35: inline styles for description",
+      "rule": "Design token usage: no raw colour/spacing/typography outside tokens.ts",
+      "issue": "Title and description paragraphs use inline styles with raw `font.body`, `font.sizeLg`, `font.sizeMd`, `font.weightBold`, `color.textPrimary`, `color.textSecondary`, `space.sm`, `space.md`. These are imported from tokens.ts (ConfirmDialog.tsx line 2), so the values themselves are correct. However, the styles are repeated across multiple elements (title, description, alert, status, buttons all receive similar font/color inline styles). This creates maintenance burden if tokens change.",
+      "recommendation": "Minor: document that this is acceptable per the contract (tokens are the source of truth). No code change required. If a future refactor extracts shared style objects, that is a polish opportunity, not a blocker."
+    },
+    {
+      "id": "F8",
+      "severity": "minor",
+      "element": "ConfirmDialog.tsx, line 55–62: error alert div",
+      "rule": "Error alert colour must have sufficient contrast against background",
+      "issue": "Error alert has color: rgb(185, 28, 28) (danger text) and backgroundColor: rgb(254, 242, 242) (dangerSurface background). Contrast ratio is approximately 6.8:1, which passes WCAG AA. Border is 1px solid rgb(254, 202, 202), which has poor contrast against both the alert background and surrounding surface. This is acceptable per WCAG (non-text, decorative border), but may reduce visual prominence for low-vision users.",
+      "recommendation": "Minor: acceptable as-is. If accessibility audit flags the border, consider increasing its opacity or using a darker shade (e.g., rgb(252, 165, 165)) to improve visual separation."
+    },
+    {
+      "id": "F9",
+      "severity": "blocker",
+      "element": "ConfirmDialog.tsx, line 60–64: Modal open/close behaviour; Modal.tsx, line 24–29: focus restore",
+      "rule": "Focus must return to trigger element after dialog closes",
+      "issue": "Modal.tsx line 28 restores focus via restoreRef.current?.focus?.() in the cleanup effect. This assumes the trigger element is still in the DOM and focusable. ConfirmDialog.tsx does not export a ref for the trigger button (the button that opens the dialog is managed by the caller). If the caller unmounts the trigger button before ConfirmDialog closes (e.g., after a successful delete closes the dialog and the parent removes the button), restoreRef.current will reference a detached element and focus will be lost.",
+      "recommendation": "This is a contract issue between ConfirmDialog and its consumer. Document in ConfirmDialog.tsx JSDoc that the caller must ensure the trigger element remains in the DOM until after onDeleted() completes and the dialog is fully closed. Alternatively, provide a fallback focus target (e.g., document.body or a specified container) in Modal.tsx."
+    },
+    {
+      "id": "F10",
+      "severity": "minor",
+      "element": "ConfirmDialog.tsx, line 42–44: state management",
+      "rule": "Error state must be cleared on user action to prevent stale announcements",
+      "issue": "Line 42 (dismiss): setFailed(false) is called, clearing the error. Line 46 (confirm): setFailed(false) is called, clearing prior errors before attempting retry. This is correct. However, if the user opens and closes the dialog without interacting (e.g., Escape closes before any action), the error state from a *previous* invocation may persist if ConfirmDialog is reused. The contract does not specify whether ConfirmDialog resets internal state on close.",
+      "recommendation": "Minor: document or verify that the parent component resets failed state if ConfirmDialog is reused across multiple delete attempts. Alternatively, add a useEffect that resets failed/busy to false when open transitions from true to false."
+    }
+  ],
+  "not_evaluated": [
+    "Actual screen reader announcements: NVDA, JAWS, VoiceOver behaviour on idle/busy/error states (would require screen reader testing harness)",
+    "Button.tsx focus-visible styles: the rendered markup does not include :focus-visible pseudo-class output; Button component source not provided in full",
+    "Mutation testing results: no mutation report provided; cannot verify that tests would catch removal of role='alert' or aria-modal",
+    "Full axe-core scan output: only evaluated rendered HTML, not automated accessibility checker results",
+    "Test coverage for keyboard contract: test file not provided; cannot verify test-to-criterion mapping",
+    "Colour token definitions in src/design-system/tokens.ts: exact RGB/hex values for color.danger, color.dangerSurface, color.dangerBorder not provided; contrast calculated from rendered HTML only",
+    "Parent component integration: how ConfirmDialog is invoked, whether trigger button remains in DOM after success, error boundary behaviour",
+    "Mobile/touch keyboard (soft keyboard) behaviour: Escape key may not be available on some devices"
+  ],
+  "announcement_strings": {
+    "idle": "dialog, Delete \"Paris photos\"?, This will permanently delete this collection and remove its photo assignments. This action can't be undone. Cancel, Delete collection. [focus is on Cancel button]",
+    "confirming": "Deleting collection… [status announced passively; buttons disabled; Escape inert; no focus movement]",
+    "error": "The collection couldn't be deleted. Check your connection and try again. [alert announced immediately on appearance; focus remains or returns to Delete button for retry; buttons enabled; Escape closes]"
+  }
+}
\ No newline at end of file
diff --git a/eval/critic_input.md b/eval/critic_input.md
new file mode 100644
index 0000000..f5af052
--- /dev/null
+++ b/eval/critic_input.md
@@ -0,0 +1,359 @@
+===== WORKFLOW CONTRACT (workflow/contract.md) =====
+# Workflow contract — fe-confirm-dialog.v1
+
+## Objective
+Let a user confirm the permanent deletion of a photo collection — seeing the
+consequence, the progress, and any failure — inside an accessible modal built
+from existing design-system primitives. Success = a review-ready branch, not
+just working code.
+
+## Grounding inputs (approved sources)
+- `docs/spec-delete-confirm.md` — requirements R1–R6, acceptance AC1–AC7 (authority)
+- `docs/a11y-dialog-pattern.md` — house dialog pattern, distilled from W3C APG
+- `src/design-system/Modal.tsx` — container, focus trap, Escape, focus restore
+- `src/design-system/Button.tsx` — variants incl. `danger`
+- `src/design-system/tokens.ts` — sole source of visual values
+- `src/__tests__/design-system.test.tsx` — house test-style exemplar
+
+Anything not listed above is treated as unknown.
+
+## Tool allowlist (implementer)
+- Read: any repo file
+- Write: `src/components/ConfirmDialog/**`, `src/stories/**`, `src/__tests__/ConfirmDialog.test.tsx`, `workflow/**`, `eval/**`, `agent-workflow-evidence.md`
+- Execute: `npm test`, `npm run typecheck`, axe-core via the test harness
+- Critic/self-review roles: `ant messages create` (claude-haiku-4-5), read-only on the diff
+- Forbidden writes: `src/design-system/**`, `package.json`, `tsconfig*`, `vitest*`, `docs/spec-*` (authority doc)
+
+## Definition of done (machine-checkable)
+- `npm run typecheck` clean; `npm test` green including new tests
+- axe-core: zero violations in idle, busy, and error states
+- Every keyboard-table row covered by a test
+- No raw colour/spacing/typography values outside `tokens.ts` in new code
+- No new dependencies; code diff ≤ 400 lines (excluding `workflow/`, `eval/`, `agent-workflow-evidence.md`)
+
+## Stop conditions — halt and emit a question + options + recommendation
+- S1. The spec leaves a required state or behaviour undefined
+- S2. A needed visual value has no token
+- S3. The task needs a primitive beyond composing `Modal` + `Button`
+- S4. The task would change `src/design-system/**` or its public API
+- S5. The a11y pattern conflicts with the spec
+- S6. A new runtime dependency is required
+- S7. An acceptance criterion cannot be verified at the role/name level
+
+## Evidence requirements
+Context brief, reuse decision table, approved plan, critic findings + per-
+finding resolution, axe scan output, expected SR announcement strings (≥3
+states), test plan + criterion→test map + state×action matrix, mutation
+report, fresh-context self-review, run metadata, retrospective.
+
+
+===== ACCESSIBILITY PATTERN REFERENCE (docs/a11y-dialog-pattern.md) =====
+# House accessibility pattern: modal confirmation dialog
+
+In-house reference, distilled from the W3C ARIA Authoring Practices Guide
+(APG) modal dialog pattern:
+https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
+
+## Required semantics
+
+- Container: `role="dialog"` (or `alertdialog` when the dialog alerts to a
+  serious consequence — permitted for destructive confirmations) with
+  `aria-modal="true"`.
+- Name: `aria-labelledby` pointing at the visible title.
+- Description: `aria-describedby` pointing at the visible body text so the
+  permanence warning is announced with the dialog.
+- Error feedback while the dialog is open: `role="alert"` so the failure is
+  announced without moving focus.
+
+## Required keyboard contract
+
+| Key | Expected behaviour |
+|---|---|
+| Tab / Shift+Tab | Cycles focus through the dialog's controls only (trapped) |
+| Escape | Closes the dialog (unless dismissal is disabled, e.g. async in flight) |
+| Enter / Space | Activates the focused control |
+
+## Focus rules
+
+- On open: move focus into the dialog. For destructive confirmations, APG
+  guidance is to focus the *least destructive* control — Cancel, not Delete.
+- While open: focus must not leave the dialog for keyboard users.
+- On close: return focus to the element that opened the dialog.
+
+## Announcements a reviewer should expect
+
+- Open: dialog role + title + body text announced.
+- Error: alert content announced immediately on appearance.
+- Close: focus back on the invoking control; its name announced.
+
+
+===== COMPONENT SOURCE (src/components/ConfirmDialog/ConfirmDialog.tsx) =====
+import { useId, useState } from "react";
+import { Button, Modal, color, font, radius, space } from "../../design-system";
+
+export interface ConfirmDialogProps {
+  open: boolean;
+  /** Shown in the title and permanence warning (spec R2). */
+  collectionName: string;
+  /** Cancel or any dismissal — always safe (spec R3). */
+  onCancel: () => void;
+  /** Async delete. Rejection keeps the dialog open in an error state (spec R4/R5). */
+  onConfirm: () => Promise<void>;
+  /** Called after a successful confirm, once the dialog is closed (spec R6). */
+  onDeleted?: () => void;
+}
+
+export function ConfirmDialog({
+  open,
+  collectionName,
+  onCancel,
+  onConfirm,
+  onDeleted,
+}: ConfirmDialogProps) {
+  const [busy, setBusy] = useState(false);
+  const [failed, setFailed] = useState(false);
+  const titleId = useId();
+  const descId = useId();
+
+  const dismiss = () => {
+    if (busy) return;
+    setFailed(false);
+    onCancel();
+  };
+
+  const confirm = () => {
+    if (busy) return;
+    setBusy(true);
+    setFailed(false);
+    onConfirm().then(
+      () => {
+        setBusy(false);
+        onDeleted?.();
+      },
+      () => {
+        setBusy(false);
+        setFailed(true);
+      },
+    );
+  };
+
+  return (
+    <Modal
+      open={open}
+      onClose={dismiss}
+      labelledBy={titleId}
+      describedBy={descId}
+      dismissable={!busy}
+    >
+      <h2
+        id={titleId}
+        style={{
+          fontFamily: font.body,
+          fontSize: font.sizeLg,
+          fontWeight: font.weightBold,
+          color: color.textPrimary,
+          margin: `0 0 ${space.sm}px`,
+        }}
+      >
+        Delete “{collectionName}”?
+      </h2>
+      <p
+        id={descId}
+        style={{
+          fontFamily: font.body,
+          fontSize: font.sizeMd,
+          color: color.textSecondary,
+          margin: `0 0 ${space.md}px`,
+        }}
+      >
+        This will permanently delete this collection and remove its photo
+        assignments. This action can’t be undone.
+      </p>
+      {failed && (
+        <div
+          role="alert"
+          style={{
+            fontFamily: font.body,
+            fontSize: font.sizeMd,
+            color: color.danger,
+            backgroundColor: color.dangerSurface,
+            border: `1px solid ${color.dangerBorder}`,
+            borderRadius: radius.control,
+            padding: `${space.sm}px ${space.md}px`,
+            marginBottom: space.md,
+          }}
+        >
+          The collection couldn’t be deleted. Check your connection and try again.
+        </div>
+      )}
+      {busy && (
+        <p
+          role="status"
+          style={{
+            fontFamily: font.body,
+            fontSize: font.sizeMd,
+            color: color.textSecondary,
+            margin: `0 0 ${space.md}px`,
+          }}
+        >
+          Deleting collection…
+        </p>
+      )}
+      <div style={{ display: "flex", justifyContent: "flex-end", gap: space.sm }}>
+        <Button variant="secondary" onClick={dismiss} disabled={busy}>
+          Cancel
+        </Button>
+        <Button variant="danger" onClick={confirm} disabled={busy}>
+          Delete collection
+        </Button>
+      </div>
+    </Modal>
+  );
+}
+
+
+===== MODAL PRIMITIVE SOURCE (src/design-system/Modal.tsx) =====
+import { useEffect, useRef } from "react";
+import type { ReactNode, RefObject } from "react";
+import { color, radius, space, zIndex } from "./tokens";
+
+export interface ModalProps {
+  open: boolean;
+  /** Called on Escape or scrim click. Ignored while dismissable is false. */
+  onClose: () => void;
+  /** id of the element that labels the dialog (aria-labelledby) */
+  labelledBy: string;
+  /** id of the element that describes the dialog (aria-describedby) */
+  describedBy?: string;
+  /** When false, Escape and scrim clicks do not dismiss (e.g. during async work). */
+  dismissable?: boolean;
+  /** Element that should receive focus when the dialog opens. Defaults to first focusable element. */
+  initialFocusRef?: RefObject<HTMLElement>;
+  children: ReactNode;
+}
+
+const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";
+
+export function Modal({
+  open,
+  onClose,
+  labelledBy,
+  describedBy,
+  dismissable = true,
+  initialFocusRef,
+  children,
+}: ModalProps) {
+  const panelRef = useRef<HTMLDivElement>(null);
+  const restoreRef = useRef<HTMLElement | null>(null);
+
+  // Capture the trigger on open; restore focus on close.
+  useEffect(() => {
+    if (open) {
+      restoreRef.current = document.activeElement as HTMLElement | null;
+      const target = initialFocusRef?.current ?? panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
+      target?.focus();
+      return () => {
+        restoreRef.current?.focus?.();
+      };
+    }
+  }, [open, initialFocusRef]);
+
+  // Escape key.
+  useEffect(() => {
+    if (!open || !dismissable) return;
+    const onKey = (e: KeyboardEvent) => {
+      if (e.key === "Escape") onClose();
+    };
+    document.addEventListener("keydown", onKey);
+    return () => document.removeEventListener("keydown", onKey);
+  }, [open, dismissable, onClose]);
+
+  if (!open) return null;
+
+  const trapTab = (e: React.KeyboardEvent) => {
+    if (e.key !== "Tab") return;
+    const items = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
+    if (!items || items.length === 0) return;
+    const first = items[0];
+    const last = items[items.length - 1];
+    if (e.shiftKey && document.activeElement === first) {
+      e.preventDefault();
+      last.focus();
+    } else if (!e.shiftKey && document.activeElement === last) {
+      e.preventDefault();
+      first.focus();
+    }
+  };
+
+  return (
+    <div
+      style={{
+        position: "fixed",
+        inset: 0,
+        backgroundColor: color.surfaceScrim,
+        zIndex: zIndex.modal,
+        display: "flex",
+        alignItems: "center",
+        justifyContent: "center",
+      }}
+      onMouseDown={(e) => {
+        if (dismissable && e.target === e.currentTarget) onClose();
+      }}
+    >
+      <div
+        ref={panelRef}
+        role="dialog"
+        aria-modal="true"
+        aria-labelledby={labelledBy}
+        aria-describedby={describedBy}
+        onKeyDown={trapTab}
+        style={{
+          backgroundColor: color.surface,
+          borderRadius: radius.surface,
+          padding: space.lg,
+          maxWidth: 420,
+          width: "90%",
+          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
+        }}
+      >
+        {children}
+      </div>
+    </div>
+  );
+}
+
+
+===== RENDERED MARKUP — idle (focus starts on Cancel) (eval/rendered/idle.html) =====
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r0:" aria-describedby=":r1:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r0:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r1:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>
+
+===== RENDERED MARKUP — confirming (async delete in flight) (eval/rendered/confirming.html) =====
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r2:" aria-describedby=":r3:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r2:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r3:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><p role="status" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">Deleting collection…</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: not-allowed; opacity: 0.6;" disabled="">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: not-allowed; opacity: 0.6;" disabled="">Delete collection</button></div></div></div>
+
+===== RENDERED MARKUP — error (delete failed, retry available) (eval/rendered/error.html) =====
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r4:" aria-describedby=":r5:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r4:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r5:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div role="alert" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(185, 28, 28); background-color: rgb(254, 242, 242); border: 1px solid rgb(254, 202, 202); border-radius: 6px; padding: 8px 16px; margin-bottom: 16px;">The collection couldn’t be deleted. Check your connection and try again.</div><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>
+
+===== KEYBOARD CONTRACT (from approved plan) =====
+- open: focus moves to Cancel (least-destructive control, APG guidance)
+- Tab / Shift+Tab: cycles between Cancel and Delete only (focus trap)
+- Escape (idle/error): calls onCancel and closes; Escape (confirming): inert
+- Enter/Space: activates focused control; Delete blocked from re-entry while busy
+- close: focus returns to the invoking trigger button
+
+
+===== REVIEW TASK =====
+You are the accessibility critic for this change (fresh context — you have not
+seen the implementation conversation). Evaluate the component against the
+pattern reference and keyboard contract. Consider: semantics (roles, names,
+descriptions, live regions), keyboard/focus behaviour visible in markup and
+code, announcement behaviour per state, contrast values in inline styles, and
+regression risk for the destructive action.
+
+Rules: every finding must cite a specific element/attribute or line; give
+severity (blocker/major/minor) with a one-line user-impact rationale; end with
+a `not_evaluated` list of things you could not verify from these inputs.
+
+Output ONLY JSON:
+{"findings": [{"id": "F1", "severity": "...", "element": "...",
+  "rule": "...", "issue": "...", "recommendation": "..."}],
+ "not_evaluated": ["..."],
+ "announcement_strings": {"idle": "...", "confirming": "...", "error": "..."}}
\ No newline at end of file
diff --git a/eval/critic_input_pass2.md b/eval/critic_input_pass2.md
new file mode 100644
index 0000000..e53c7d9
--- /dev/null
+++ b/eval/critic_input_pass2.md
@@ -0,0 +1,285 @@
+===== YOUR PASS-1 FINDINGS (eval/critic_findings.json) =====
+{
+  "findings": [
+    {
+      "id": "F1",
+      "severity": "blocker",
+      "element": "ConfirmDialog.tsx, line 31: dismiss() function",
+      "rule": "ARIA modal focus management (W3C APG): focus must move to least-destructive control on open",
+      "issue": "Modal opens with focus on the first focusable element (Cancel button, via Modal.tsx line 51 default). However, there is no explicit initialFocusRef passed to Modal, so focus behaviour depends entirely on DOM order. If Button children are reordered in the flex container, focus trap may activate on Delete instead. The pattern requires guaranteed focus on Cancel to prevent accidental destructive action.",
+      "recommendation": "Pass an explicit ref to the Cancel button and provide it as initialFocusRef prop to Modal: `<Button ref={cancelRef} ... /> ... <Modal initialFocusRef={cancelRef} .../>`. Verify in test that focus is on Cancel button after open."
+    },
+    {
+      "id": "F2",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 55–62: error alert div",
+      "rule": "Live region announcements must be perceivable before focus moves",
+      "issue": "The error alert has role='alert' and appears at line 55–62 when failed=true. However, the alert is rendered *after* the description paragraph (id=descId) but *before* the buttons. Screen reader users navigating by Tab will not receive immediate announcement of the alert on its appearance; they must navigate to it. APG pattern requires alert content to be announced without focus movement.",
+      "recommendation": "Alert is correctly marked with role='alert', which should trigger an announcement on insertion. Verify in axe-core scan that the alert region is perceivable. If screen reader testing shows the announcement is delayed, consider rendering the alert higher in the DOM (after the description) or using aria-live='assertive' in addition."
+    },
+    {
+      "id": "F3",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 48–53: busy status message",
+      "rule": "Live region semantics must not collide with existing aria-describedby",
+      "issue": "While confirming (busy=true), a new <p role='status'> element is inserted with the text 'Deleting collection…'. This status region is correctly marked with role='status' (implicit aria-live='polite'). However, the Modal still declares aria-describedby=descId, which points only to the original description. The busy status is *not* included in aria-describedby, so a screen reader announcing the full dialog description will not include the in-progress state on subsequent focus visits.",
+      "recommendation": "Consider whether aria-describedby should be updated to include the status element's id when busy is true, or accept that the status is announced passively via role='status' alone. If the latter, document this design decision in test expectations. Verify with screen reader testing that the user hears 'Deleting collection…' without needing to navigate."
+    },
+    {
+      "id": "F4",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 48–53: busy status message; Modal.tsx, line 46–50: Escape listener",
+      "rule": "Keyboard contract: Escape must not close the dialog while async work is in flight",
+      "issue": "Modal.tsx line 48 checks dismissable before closing on Escape. ConfirmDialog.tsx line 56 passes dismissable={!busy} to Modal (line 44). This correctly prevents Escape from closing during deletion. However, there is no visual or programmatic indication to keyboard users that Escape is now inert. Users may press Escape repeatedly, wondering if they are trapped, with no feedback.",
+      "recommendation": "Add an aria-label or tooltip to the dialog or buttons indicating 'Press Escape to close' (idle/error) and removing the hint while busy. Alternatively, in test, verify that pressing Escape has no effect and document the expected user perception."
+    },
+    {
+      "id": "F5",
+      "severity": "major",
+      "element": "ConfirmDialog.tsx, line 72–76: button container div",
+      "rule": "Button focus order must prevent accidental activation of dangerous action",
+      "issue": "The two buttons are in a flex container with order determined by DOM (Cancel, then Delete). Modal.tsx FOCUSABLE selector (line 10) will find them in this order. When Tab cycles forward from Cancel, it goes to Delete. When Tab cycles backward from Delete, it goes to Cancel. This is correct. However, there is no visual focus indicator specified in the Button component source. If Button does not render a visible focus ring, keyboard users will not see which button is focused, risking accidental activation on Enter.",
+      "recommendation": "Verify that Button.tsx renders a visible outline or border on :focus-visible. Inspect rendered markup for buttons' styles when focused. If missing, add a focus indicator (e.g., `outline: 2px solid currentColor; outline-offset: 2px`) to Button variant styles."
+    },
+    {
+      "id": "F6",
+      "severity": "minor",
+      "element": "eval/rendered/idle.html: both buttons; eval/rendered/confirming.html: both buttons disabled",
+      "rule": "Button disabled state must have sufficient contrast and visual differentiation",
+      "issue": "In confirming state (eval/rendered/confirming.html), both buttons have cursor: not-allowed; opacity: 0.6. The danger button has background-color: rgb(185, 28, 28) with opacity 0.6, resulting in an effective color of approximately rgb(220, 142, 142). Text color is rgb(255, 255, 255). The contrast ratio is approximately 3.5:1, which fails WCAG AA standard (4.5:1 for normal text). The secondary button has similar issues.",
+      "recommendation": "Either increase opacity during disabled state, adjust the disabled button color to maintain ≥4.5:1 contrast, or use a different visual indicator (e.g., striped pattern, icon). Verify with axe-core that disabled buttons meet WCAG AA contrast in all states."
+    },
+    {
+      "id": "F7",
+      "severity": "minor",
+      "element": "ConfirmDialog.tsx, line 23–28: inline styles for title; line 29–35: inline styles for description",
+      "rule": "Design token usage: no raw colour/spacing/typography outside tokens.ts",
+      "issue": "Title and description paragraphs use inline styles with raw `font.body`, `font.sizeLg`, `font.sizeMd`, `font.weightBold`, `color.textPrimary`, `color.textSecondary`, `space.sm`, `space.md`. These are imported from tokens.ts (ConfirmDialog.tsx line 2), so the values themselves are correct. However, the styles are repeated across multiple elements (title, description, alert, status, buttons all receive similar font/color inline styles). This creates maintenance burden if tokens change.",
+      "recommendation": "Minor: document that this is acceptable per the contract (tokens are the source of truth). No code change required. If a future refactor extracts shared style objects, that is a polish opportunity, not a blocker."
+    },
+    {
+      "id": "F8",
+      "severity": "minor",
+      "element": "ConfirmDialog.tsx, line 55–62: error alert div",
+      "rule": "Error alert colour must have sufficient contrast against background",
+      "issue": "Error alert has color: rgb(185, 28, 28) (danger text) and backgroundColor: rgb(254, 242, 242) (dangerSurface background). Contrast ratio is approximately 6.8:1, which passes WCAG AA. Border is 1px solid rgb(254, 202, 202), which has poor contrast against both the alert background and surrounding surface. This is acceptable per WCAG (non-text, decorative border), but may reduce visual prominence for low-vision users.",
+      "recommendation": "Minor: acceptable as-is. If accessibility audit flags the border, consider increasing its opacity or using a darker shade (e.g., rgb(252, 165, 165)) to improve visual separation."
+    },
+    {
+      "id": "F9",
+      "severity": "blocker",
+      "element": "ConfirmDialog.tsx, line 60–64: Modal open/close behaviour; Modal.tsx, line 24–29: focus restore",
+      "rule": "Focus must return to trigger element after dialog closes",
+      "issue": "Modal.tsx line 28 restores focus via restoreRef.current?.focus?.() in the cleanup effect. This assumes the trigger element is still in the DOM and focusable. ConfirmDialog.tsx does not export a ref for the trigger button (the button that opens the dialog is managed by the caller). If the caller unmounts the trigger button before ConfirmDialog closes (e.g., after a successful delete closes the dialog and the parent removes the button), restoreRef.current will reference a detached element and focus will be lost.",
+      "recommendation": "This is a contract issue between ConfirmDialog and its consumer. Document in ConfirmDialog.tsx JSDoc that the caller must ensure the trigger element remains in the DOM until after onDeleted() completes and the dialog is fully closed. Alternatively, provide a fallback focus target (e.g., document.body or a specified container) in Modal.tsx."
+    },
+    {
+      "id": "F10",
+      "severity": "minor",
+      "element": "ConfirmDialog.tsx, line 42–44: state management",
+      "rule": "Error state must be cleared on user action to prevent stale announcements",
+      "issue": "Line 42 (dismiss): setFailed(false) is called, clearing the error. Line 46 (confirm): setFailed(false) is called, clearing prior errors before attempting retry. This is correct. However, if the user opens and closes the dialog without interacting (e.g., Escape closes before any action), the error state from a *previous* invocation may persist if ConfirmDialog is reused. The contract does not specify whether ConfirmDialog resets internal state on close.",
+      "recommendation": "Minor: document or verify that the parent component resets failed state if ConfirmDialog is reused across multiple delete attempts. Alternatively, add a useEffect that resets failed/busy to false when open transitions from true to false."
+    }
+  ],
+  "not_evaluated": [
+    "Actual screen reader announcements: NVDA, JAWS, VoiceOver behaviour on idle/busy/error states (would require screen reader testing harness)",
+    "Button.tsx focus-visible styles: the rendered markup does not include :focus-visible pseudo-class output; Button component source not provided in full",
+    "Mutation testing results: no mutation report provided; cannot verify that tests would catch removal of role='alert' or aria-modal",
+    "Full axe-core scan output: only evaluated rendered HTML, not automated accessibility checker results",
+    "Test coverage for keyboard contract: test file not provided; cannot verify test-to-criterion mapping",
+    "Colour token definitions in src/design-system/tokens.ts: exact RGB/hex values for color.danger, color.dangerSurface, color.dangerBorder not provided; contrast calculated from rendered HTML only",
+    "Parent component integration: how ConfirmDialog is invoked, whether trigger button remains in DOM after success, error boundary behaviour",
+    "Mobile/touch keyboard (soft keyboard) behaviour: Escape key may not be available on some devices"
+  ],
+  "announcement_strings": {
+    "idle": "dialog, Delete \"Paris photos\"?, This will permanently delete this collection and remove its photo assignments. This action can't be undone. Cancel, Delete collection. [focus is on Cancel button]",
+    "confirming": "Deleting collection… [status announced passively; buttons disabled; Escape inert; no focus movement]",
+    "error": "The collection couldn't be deleted. Check your connection and try again. [alert announced immediately on appearance; focus remains or returns to Delete button for retry; buttons enabled; Escape closes]"
+  }
+}
+
+===== IMPLEMENTER'S RESOLUTIONS (per finding) (eval/critic_resolutions.md) =====
+# Accessibility critic loop — resolutions (pass 1)
+
+Critic: claude-haiku-4-5-20251001, fresh context, read-only. Input: eval/critic_input.md.
+Raw output: eval/critic_raw.txt; parsed: eval/critic_findings.json.
+
+| ID | Severity | Resolution | Disposition |
+|----|----------|-----------|-------------|
+| F1 | blocker | Initial focus relied on DOM order. First fix attempt (`autoFocus` on Cancel) regressed focus-restore: autoFocus fired in the mutation phase, before Modal's passive effect snapshots `document.activeElement`, so the restore target became the soon-to-be-unmounted Cancel button. Reverted. Final disposition: Cancel is pinned first in DOM order with an invariant comment, and the AC6 test asserts focus lands on Cancel by accessible name — a future reorder fails CI, not users. Proper fix (explicit `initialFocusRef`) requires `forwardRef` on shared `Button` → stop condition S4 → recorded as a PR recommendation to the design-system owner. | resolved-by-test + recommendation |
+| F2 | major | role="alert" IS the announce-on-insertion mechanism (APG); the critic's own note acknowledges it should announce without focus movement. Verified present in rendered error markup and by the `findByRole("alert")` assertion. Actual NVDA/VoiceOver audio is honestly listed under not_evaluated. | acknowledged |
+| F3 | major | Design decision documented in code comment: `role="status"` announces "Deleting collection…" via its implicit polite live region on insertion; extending `aria-describedby` to include the busy state would duplicate the permanence warning in re-announcements. | resolved-by-doc |
+| F4 | major | Escape-inert-during-busy is spec R4 (required). The `role="status"` text is the in-flight signal; adding an Escape hint is out of spec scope. Recorded as an open question for the human reviewer. | acknowledged + open question |
+| F5 | major | Verified: no style suppresses `outline`, so the browser default focus ring is present. `Button` lacks a styled `:focus-visible` ring — that is a design-system change (S4, out of write scope). Recorded as a PR recommendation to the design-system owner. | acknowledged + recommendation |
+| F6 | minor | Disabled-control contrast ~3.5:1 is exempt under WCAG 1.4.3 (inactive components). No change. | acknowledged |
+| F7 | minor | Values ARE tokens (color.*, space.*, font.*) — contract-compliant; repetition is a polish opportunity, not a defect. | acknowledged |
+| F8 | minor | Alert border is decorative non-text; WCAG non-text contrast applies to meaningful indicators only. | acknowledged |
+| F9 | blocker | Real issue, confirmed. Trigger is caller-owned; on success the deleted row may unmount before the dialog finishes closing, leaving focus nowhere. Fix in scope: caller contract documented on `onDeleted` JSDoc (keep the trigger mounted through close, or move focus deliberately e.g. to the list heading). A Modal-level fallback focus target is a design-system change (S4) → PR recommendation. | resolved-by-doc + recommendation |
+| F10 | minor | Real edge, fixed: `busy`/`failed` now reset on `open`→true so a dialog closed mid-flight cannot reopen stuck. Reset deliberately placed on open — resetting on close regressed focus restore (same-commit ordering). | resolved |
+
+
+===== UPDATED COMPONENT SOURCE (src/components/ConfirmDialog/ConfirmDialog.tsx) =====
+import { useEffect, useId, useState } from "react";
+import { Button, Modal, color, font, radius, space } from "../../design-system";
+
+export interface ConfirmDialogProps {
+  open: boolean;
+  /** Shown in the title and permanence warning (spec R2). */
+  collectionName: string;
+  /** Cancel or any dismissal — always safe (spec R3). */
+  onCancel: () => void;
+  /** Async delete. Rejection keeps the dialog open in an error state (spec R4/R5). */
+  onConfirm: () => Promise<void>;
+  /** Called after a successful confirm, once the dialog is closed (spec R6).
+   *  Caller contract (a11y): the control that opened the dialog must stay in
+   *  the DOM until the dialog is fully closed so focus can return to it; if
+   *  the deleted row is unmounted, the caller must move focus deliberately
+   *  (e.g. to the list heading). */
+  onDeleted?: () => void;
+}
+
+export function ConfirmDialog({
+  open,
+  collectionName,
+  onCancel,
+  onConfirm,
+  onDeleted,
+}: ConfirmDialogProps) {
+  const [busy, setBusy] = useState(false);
+  const [failed, setFailed] = useState(false);
+  const titleId = useId();
+
+  // F10: a dialog closed mid-flight must not reopen still busy or showing a
+  // stale error. Reset on open, not on close — resetting on close would run
+  // state updates in the same commit where Modal restores trigger focus.
+  useEffect(() => {
+    if (open) {
+      setBusy(false);
+      setFailed(false);
+    }
+  }, [open]);
+  const descId = useId();
+
+  const dismiss = () => {
+    if (busy) return;
+    setFailed(false);
+    onCancel();
+  };
+
+  const confirm = () => {
+    if (busy) return;
+    setBusy(true);
+    setFailed(false);
+    onConfirm().then(
+      () => {
+        setBusy(false);
+        onDeleted?.();
+      },
+      () => {
+        setBusy(false);
+        setFailed(true);
+      },
+    );
+  };
+
+  return (
+    <Modal
+      open={open}
+      onClose={dismiss}
+      labelledBy={titleId}
+      describedBy={descId}
+      dismissable={!busy}
+    >
+      <h2
+        id={titleId}
+        style={{
+          fontFamily: font.body,
+          fontSize: font.sizeLg,
+          fontWeight: font.weightBold,
+          color: color.textPrimary,
+          margin: `0 0 ${space.sm}px`,
+        }}
+      >
+        Delete “{collectionName}”?
+      </h2>
+      <p
+        id={descId}
+        style={{
+          fontFamily: font.body,
+          fontSize: font.sizeMd,
+          color: color.textSecondary,
+          margin: `0 0 ${space.md}px`,
+        }}
+      >
+        This will permanently delete this collection and remove its photo
+        assignments. This action can’t be undone.
+      </p>
+      {failed && (
+        <div
+          role="alert"
+          style={{
+            fontFamily: font.body,
+            fontSize: font.sizeMd,
+            color: color.danger,
+            backgroundColor: color.dangerSurface,
+            border: `1px solid ${color.dangerBorder}`,
+            borderRadius: radius.control,
+            padding: `${space.sm}px ${space.md}px`,
+            marginBottom: space.md,
+          }}
+        >
+          The collection couldn’t be deleted. Check your connection and try again.
+        </div>
+      )}
+      {/* F3: role="status" announces "Deleting…" via polite live region on
+          insertion; aria-describedby stays on the permanence warning so
+          re-announcements do not duplicate the description. */}
+      {busy && (
+        <p
+          role="status"
+          style={{
+            fontFamily: font.body,
+            fontSize: font.sizeMd,
+            color: color.textSecondary,
+            margin: `0 0 ${space.md}px`,
+          }}
+        >
+          Deleting collection…
+        </p>
+      )}
+      {/* F1: Cancel MUST stay first in DOM order — Modal focuses the first
+          focusable element, and APG wants the least-destructive control
+          focused. Guarded by the AC6 focus test; explicit initialFocusRef
+          would need forwardRef on Button (design-system change). */}
+      <div style={{ display: "flex", justifyContent: "flex-end", gap: space.sm }}>
+        <Button variant="secondary" onClick={dismiss} disabled={busy}>
+          Cancel
+        </Button>
+        <Button variant="danger" onClick={confirm} disabled={busy}>
+          Delete collection
+        </Button>
+      </div>
+    </Modal>
+  );
+}
+
+
+===== UPDATED MARKUP — idle (eval/rendered/idle.html) =====
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r0:" aria-describedby=":r1:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r0:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r1:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>
+
+===== UPDATED MARKUP — confirming (eval/rendered/confirming.html) =====
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r2:" aria-describedby=":r3:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r2:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r3:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><p role="status" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">Deleting collection…</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: not-allowed; opacity: 0.6;" disabled="">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: not-allowed; opacity: 0.6;" disabled="">Delete collection</button></div></div></div>
+
+===== UPDATED MARKUP — error (eval/rendered/error.html) =====
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r4:" aria-describedby=":r5:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r4:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r5:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div role="alert" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(185, 28, 28); background-color: rgb(254, 242, 242); border: 1px solid rgb(254, 202, 202); border-radius: 6px; padding: 8px 16px; margin-bottom: 16px;">The collection couldn’t be deleted. Check your connection and try again.</div><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>
+
+===== RE-EVALUATION TASK =====
+Re-evaluate each of your pass-1 findings against the updated source and the
+implementer's dispositions. For each finding ID state: resolved / partially-
+resolved / contested / not-a-finding, with one line of justification. Then
+list any NEW findings introduced by the fixes (should be none or few).
+Output ONLY JSON:
+{"verdicts": [{"id": "F1", "verdict": "...", "note": "..."}],
+ "new_findings": [{"id": "N1", "severity": "...", "issue": "..."}],
+ "escalate_to_human": ["finding ids needing human judgement"]}
\ No newline at end of file
diff --git a/eval/critic_raw.txt b/eval/critic_raw.txt
new file mode 100644
index 0000000..b2ad388
--- /dev/null
+++ b/eval/critic_raw.txt
@@ -0,0 +1,33 @@
+{
+  "model": "claude-haiku-4-5-20251001",
+  "id": "msg_011CiG1jkG1r6dnvxfLcnqhR",
+  "type": "message",
+  "role": "assistant",
+  "content": [
+    {
+      "type": "text",
+      "text": "```json\n{\n  \"findings\": [\n    {\n      \"id\": \"F1\",\n      \"severity\": \"blocker\",\n      \"element\": \"ConfirmDialog.tsx, line 31: dismiss() function\",\n      \"rule\": \"ARIA modal focus management (W3C APG): focus must move to least-destructive control on open\",\n      \"issue\": \"Modal opens with focus on the first focusable element (Cancel button, via Modal.tsx line 51 default). However, there is no explicit initialFocusRef passed to Modal, so focus behaviour depends entirely on DOM order. If Button children are reordered in the flex container, focus trap may activate on Delete instead. The pattern requires guaranteed focus on Cancel to prevent accidental destructive action.\",\n      \"recommendation\": \"Pass an explicit ref to the Cancel button and provide it as initialFocusRef prop to Modal: `<Button ref={cancelRef} ... /> ... <Modal initialFocusRef={cancelRef} .../>`. Verify in test that focus is on Cancel button after open.\"\n    },\n    {\n      \"id\": \"F2\",\n      \"severity\": \"major\",\n      \"element\": \"ConfirmDialog.tsx, line 55–62: error alert div\",\n      \"rule\": \"Live region announcements must be perceivable before focus moves\",\n      \"issue\": \"The error alert has role='alert' and appears at line 55–62 when failed=true. However, the alert is rendered *after* the description paragraph (id=descId) but *before* the buttons. Screen reader users navigating by Tab will not receive immediate announcement of the alert on its appearance; they must navigate to it. APG pattern requires alert content to be announced without focus movement.\",\n      \"recommendation\": \"Alert is correctly marked with role='alert', which should trigger an announcement on insertion. Verify in axe-core scan that the alert region is perceivable. If screen reader testing shows the announcement is delayed, consider rendering the alert higher in the DOM (after the description) or using aria-live='assertive' in addition.\"\n    },\n    {\n      \"id\": \"F3\",\n      \"severity\": \"major\",\n      \"element\": \"ConfirmDialog.tsx, line 48–53: busy status message\",\n      \"rule\": \"Live region semantics must not collide with existing aria-describedby\",\n      \"issue\": \"While confirming (busy=true), a new <p role='status'> element is inserted with the text 'Deleting collection…'. This status region is correctly marked with role='status' (implicit aria-live='polite'). However, the Modal still declares aria-describedby=descId, which points only to the original description. The busy status is *not* included in aria-describedby, so a screen reader announcing the full dialog description will not include the in-progress state on subsequent focus visits.\",\n      \"recommendation\": \"Consider whether aria-describedby should be updated to include the status element's id when busy is true, or accept that the status is announced passively via role='status' alone. If the latter, document this design decision in test expectations. Verify with screen reader testing that the user hears 'Deleting collection…' without needing to navigate.\"\n    },\n    {\n      \"id\": \"F4\",\n      \"severity\": \"major\",\n      \"element\": \"ConfirmDialog.tsx, line 48–53: busy status message; Modal.tsx, line 46–50: Escape listener\",\n      \"rule\": \"Keyboard contract: Escape must not close the dialog while async work is in flight\",\n      \"issue\": \"Modal.tsx line 48 checks dismissable before closing on Escape. ConfirmDialog.tsx line 56 passes dismissable={!busy} to Modal (line 44). This correctly prevents Escape from closing during deletion. However, there is no visual or programmatic indication to keyboard users that Escape is now inert. Users may press Escape repeatedly, wondering if they are trapped, with no feedback.\",\n      \"recommendation\": \"Add an aria-label or tooltip to the dialog or buttons indicating 'Press Escape to close' (idle/error) and removing the hint while busy. Alternatively, in test, verify that pressing Escape has no effect and document the expected user perception.\"\n    },\n    {\n      \"id\": \"F5\",\n      \"severity\": \"major\",\n      \"element\": \"ConfirmDialog.tsx, line 72–76: button container div\",\n      \"rule\": \"Button focus order must prevent accidental activation of dangerous action\",\n      \"issue\": \"The two buttons are in a flex container with order determined by DOM (Cancel, then Delete). Modal.tsx FOCUSABLE selector (line 10) will find them in this order. When Tab cycles forward from Cancel, it goes to Delete. When Tab cycles backward from Delete, it goes to Cancel. This is correct. However, there is no visual focus indicator specified in the Button component source. If Button does not render a visible focus ring, keyboard users will not see which button is focused, risking accidental activation on Enter.\",\n      \"recommendation\": \"Verify that Button.tsx renders a visible outline or border on :focus-visible. Inspect rendered markup for buttons' styles when focused. If missing, add a focus indicator (e.g., `outline: 2px solid currentColor; outline-offset: 2px`) to Button variant styles.\"\n    },\n    {\n      \"id\": \"F6\",\n      \"severity\": \"minor\",\n      \"element\": \"eval/rendered/idle.html: both buttons; eval/rendered/confirming.html: both buttons disabled\",\n      \"rule\": \"Button disabled state must have sufficient contrast and visual differentiation\",\n      \"issue\": \"In confirming state (eval/rendered/confirming.html), both buttons have cursor: not-allowed; opacity: 0.6. The danger button has background-color: rgb(185, 28, 28) with opacity 0.6, resulting in an effective color of approximately rgb(220, 142, 142). Text color is rgb(255, 255, 255). The contrast ratio is approximately 3.5:1, which fails WCAG AA standard (4.5:1 for normal text). The secondary button has similar issues.\",\n      \"recommendation\": \"Either increase opacity during disabled state, adjust the disabled button color to maintain ≥4.5:1 contrast, or use a different visual indicator (e.g., striped pattern, icon). Verify with axe-core that disabled buttons meet WCAG AA contrast in all states.\"\n    },\n    {\n      \"id\": \"F7\",\n      \"severity\": \"minor\",\n      \"element\": \"ConfirmDialog.tsx, line 23–28: inline styles for title; line 29–35: inline styles for description\",\n      \"rule\": \"Design token usage: no raw colour/spacing/typography outside tokens.ts\",\n      \"issue\": \"Title and description paragraphs use inline styles with raw `font.body`, `font.sizeLg`, `font.sizeMd`, `font.weightBold`, `color.textPrimary`, `color.textSecondary`, `space.sm`, `space.md`. These are imported from tokens.ts (ConfirmDialog.tsx line 2), so the values themselves are correct. However, the styles are repeated across multiple elements (title, description, alert, status, buttons all receive similar font/color inline styles). This creates maintenance burden if tokens change.\",\n      \"recommendation\": \"Minor: document that this is acceptable per the contract (tokens are the source of truth). No code change required. If a future refactor extracts shared style objects, that is a polish opportunity, not a blocker.\"\n    },\n    {\n      \"id\": \"F8\",\n      \"severity\": \"minor\",\n      \"element\": \"ConfirmDialog.tsx, line 55–62: error alert div\",\n      \"rule\": \"Error alert colour must have sufficient contrast against background\",\n      \"issue\": \"Error alert has color: rgb(185, 28, 28) (danger text) and backgroundColor: rgb(254, 242, 242) (dangerSurface background). Contrast ratio is approximately 6.8:1, which passes WCAG AA. Border is 1px solid rgb(254, 202, 202), which has poor contrast against both the alert background and surrounding surface. This is acceptable per WCAG (non-text, decorative border), but may reduce visual prominence for low-vision users.\",\n      \"recommendation\": \"Minor: acceptable as-is. If accessibility audit flags the border, consider increasing its opacity or using a darker shade (e.g., rgb(252, 165, 165)) to improve visual separation.\"\n    },\n    {\n      \"id\": \"F9\",\n      \"severity\": \"blocker\",\n      \"element\": \"ConfirmDialog.tsx, line 60–64: Modal open/close behaviour; Modal.tsx, line 24–29: focus restore\",\n      \"rule\": \"Focus must return to trigger element after dialog closes\",\n      \"issue\": \"Modal.tsx line 28 restores focus via restoreRef.current?.focus?.() in the cleanup effect. This assumes the trigger element is still in the DOM and focusable. ConfirmDialog.tsx does not export a ref for the trigger button (the button that opens the dialog is managed by the caller). If the caller unmounts the trigger button before ConfirmDialog closes (e.g., after a successful delete closes the dialog and the parent removes the button), restoreRef.current will reference a detached element and focus will be lost.\",\n      \"recommendation\": \"This is a contract issue between ConfirmDialog and its consumer. Document in ConfirmDialog.tsx JSDoc that the caller must ensure the trigger element remains in the DOM until after onDeleted() completes and the dialog is fully closed. Alternatively, provide a fallback focus target (e.g., document.body or a specified container) in Modal.tsx.\"\n    },\n    {\n      \"id\": \"F10\",\n      \"severity\": \"minor\",\n      \"element\": \"ConfirmDialog.tsx, line 42–44: state management\",\n      \"rule\": \"Error state must be cleared on user action to prevent stale announcements\",\n      \"issue\": \"Line 42 (dismiss): setFailed(false) is called, clearing the error. Line 46 (confirm): setFailed(false) is called, clearing prior errors before attempting retry. This is correct. However, if the user opens and closes the dialog without interacting (e.g., Escape closes before any action), the error state from a *previous* invocation may persist if ConfirmDialog is reused. The contract does not specify whether ConfirmDialog resets internal state on close.\",\n      \"recommendation\": \"Minor: document or verify that the parent component resets failed state if ConfirmDialog is reused across multiple delete attempts. Alternatively, add a useEffect that resets failed/busy to false when open transitions from true to false.\"\n    }\n  ],\n  \"not_evaluated\": [\n    \"Actual screen reader announcements: NVDA, JAWS, VoiceOver behaviour on idle/busy/error states (would require screen reader testing harness)\",\n    \"Button.tsx focus-visible styles: the rendered markup does not include :focus-visible pseudo-class output; Button component source not provided in full\",\n    \"Mutation testing results: no mutation report provided; cannot verify that tests would catch removal of role='alert' or aria-modal\",\n    \"Full axe-core scan output: only evaluated rendered HTML, not automated accessibility checker results\",\n    \"Test coverage for keyboard contract: test file not provided; cannot verify test-to-criterion mapping\",\n    \"Colour token definitions in src/design-system/tokens.ts: exact RGB/hex values for color.danger, color.dangerSurface, color.dangerBorder not provided; contrast calculated from rendered HTML only\",\n    \"Parent component integration: how ConfirmDialog is invoked, whether trigger button remains in DOM after success, error boundary behaviour\",\n    \"Mobile/touch keyboard (soft keyboard) behaviour: Escape key may not be available on some devices\"\n  ],\n  \"announcement_strings\": {\n    \"idle\": \"dialog, Delete \\\"Paris photos\\\"?, This will permanently delete this collection and remove its photo assignments. This action can't be undone. Cancel, Delete collection. [focus is on Cancel button]\",\n    \"confirming\": \"Deleting collection… [status announced passively; buttons disabled; Escape inert; no focus movement]\",\n    \"error\": \"The collection couldn't be deleted. Check your connection and try again. [alert announced immediately on appearance; focus remains or returns to Delete button for retry; buttons enabled; Escape closes]\"\n  }\n}\n```"
+    }
+  ],
+  "container": null,
+  "stop_reason": "end_turn",
+  "stop_sequence": null,
+  "stop_details": null,
+  "usage": {
+    "input_tokens": 5629,
+    "cache_creation_input_tokens": 0,
+    "cache_read_input_tokens": 0,
+    "cache_creation": {
+      "ephemeral_5m_input_tokens": 0,
+      "ephemeral_1h_input_tokens": 0
+    },
+    "output_tokens": 2917,
+    "service_tier": "standard",
+    "inference_geo": "not_available",
+    "speed": "standard"
+  },
+  "diagnostics": null
+}
+
+
+=== STDERR ===
diff --git a/eval/critic_raw_pass2.txt b/eval/critic_raw_pass2.txt
new file mode 100644
index 0000000..0e93886
--- /dev/null
+++ b/eval/critic_raw_pass2.txt
@@ -0,0 +1,33 @@
+{
+  "model": "claude-haiku-4-5-20251001",
+  "id": "msg_011CiG1zWUiQ1ywywNw8GjYo",
+  "type": "message",
+  "role": "assistant",
+  "content": [
+    {
+      "type": "text",
+      "text": "```json\n{\n  \"verdicts\": [\n    {\n      \"id\": \"F1\",\n      \"verdict\": \"resolved\",\n      \"note\": \"Cancel button pinned first in DOM order (line 73–76 button container); invariant enforced by AC6 test asserting focus lands on Cancel by accessible name. autoFocus regression documented and reverted. Design-system change (initialFocusRef) recorded as recommendation, not blocker.\"\n    },\n    {\n      \"id\": \"F2\",\n      \"verdict\": \"resolved\",\n      \"note\": \"role='alert' present on error div (line 55–62); APG-compliant announcement-on-insertion mechanism confirmed in rendered error.html. Actual screen reader audio beyond scope of source review.\"\n    },\n    {\n      \"id\": \"F3\",\n      \"verdict\": \"resolved\",\n      \"note\": \"Design decision documented in code comment (line 60–62): role='status' announces 'Deleting…' via polite live region; aria-describedby intentionally omits busy state to avoid re-announcement duplication. Contract clear.\"\n    },\n    {\n      \"id\": \"F4\",\n      \"verdict\": \"acknowledged\",\n      \"note\": \"Escape-inert-during-busy (dismissable={!busy}, line 56) confirmed; role='status' text 'Deleting collection…' provides in-flight signal. Escape hint ('Press Escape to close') not in spec scope R4; recorded as open question for human reviewer.\"\n    },\n    {\n      \"id\": \"F5\",\n      \"verdict\": \"acknowledged\",\n      \"note\": \"Browser default focus ring present (no style suppression in rendered markup); styled :focus-visible not found in Button component. Design-system change S4 recorded as PR recommendation; not a blocker for ConfirmDialog.\"\n    },\n    {\n      \"id\": \"F6\",\n      \"verdict\": \"resolved\",\n      \"note\": \"Disabled-control contrast ~3.5:1 exempt under WCAG 1.4.3 inactive components. No change required or made.\"\n    },\n    {\n      \"id\": \"F7\",\n      \"verdict\": \"resolved\",\n      \"note\": \"All colour, space, font values sourced from tokens (line 2 imports). Repetition is polish opportunity; contract-compliant. No code change required.\"\n    },\n    {\n      \"id\": \"F8\",\n      \"verdict\": \"resolved\",\n      \"note\": \"Alert border is decorative non-text; WCAG non-text contrast rule does not apply to meaningful indicators only. Acceptable as-is.\"\n    },\n    {\n      \"id\": \"F9\",\n      \"verdict\": \"resolved\",\n      \"note\": \"Caller contract documented in onDeleted JSDoc (line 15–18): 'trigger must stay in DOM until dialog fully closes; if deleted row unmounts, caller must move focus deliberately (e.g. to list heading).' Real issue mitigated by explicit documentation. Modal-level fallback (design-system S4) recorded as PR recommendation.\"\n    },\n    {\n      \"id\": \"F10\",\n      \"verdict\": \"resolved\",\n      \"note\": \"useEffect (line 24–28) resets busy/failed on open→true transition; placement documented (line 20–23) to avoid regression of focus restore. Edge case fixed: dialog closed mid-flight will not reopen stuck.\"\n    }\n  ],\n  \"new_findings\": [],\n  \"escalate_to_human\": [\n    \"F4: Escape-inert feedback. Code resolves the technical contract (dismissable={!busy}), but no user-facing affordance (tooltip, aria-label, or status update) indicates Escape is inert during busy state. Human judgment: is role='status' text sufficient, or should Escape feedback be added?\"\n  ]\n}\n```"
+    }
+  ],
+  "container": null,
+  "stop_reason": "end_turn",
+  "stop_sequence": null,
+  "stop_details": null,
+  "usage": {
+    "input_tokens": 7396,
+    "cache_creation_input_tokens": 0,
+    "cache_read_input_tokens": 0,
+    "cache_creation": {
+      "ephemeral_5m_input_tokens": 0,
+      "ephemeral_1h_input_tokens": 0
+    },
+    "output_tokens": 908,
+    "service_tier": "standard",
+    "inference_geo": "not_available",
+    "speed": "standard"
+  },
+  "diagnostics": null
+}
+
+
+=== STDERR ===
diff --git a/eval/critic_resolutions.md b/eval/critic_resolutions.md
new file mode 100644
index 0000000..ad03be0
--- /dev/null
+++ b/eval/critic_resolutions.md
@@ -0,0 +1,17 @@
+# Accessibility critic loop — resolutions (pass 1)
+
+Critic: claude-haiku-4-5-20251001, fresh context, read-only. Input: eval/critic_input.md.
+Raw output: eval/critic_raw.txt; parsed: eval/critic_findings.json.
+
+| ID | Severity | Resolution | Disposition |
+|----|----------|-----------|-------------|
+| F1 | blocker | Initial focus relied on DOM order. First fix attempt (`autoFocus` on Cancel) regressed focus-restore: autoFocus fired in the mutation phase, before Modal's passive effect snapshots `document.activeElement`, so the restore target became the soon-to-be-unmounted Cancel button. Reverted. Final disposition: Cancel is pinned first in DOM order with an invariant comment, and the AC6 test asserts focus lands on Cancel by accessible name — a future reorder fails CI, not users. Proper fix (explicit `initialFocusRef`) requires `forwardRef` on shared `Button` → stop condition S4 → recorded as a PR recommendation to the design-system owner. | resolved-by-test + recommendation |
+| F2 | major | role="alert" IS the announce-on-insertion mechanism (APG); the critic's own note acknowledges it should announce without focus movement. Verified present in rendered error markup and by the `findByRole("alert")` assertion. Actual NVDA/VoiceOver audio is honestly listed under not_evaluated. | acknowledged |
+| F3 | major | Design decision documented in code comment: `role="status"` announces "Deleting collection…" via its implicit polite live region on insertion; extending `aria-describedby` to include the busy state would duplicate the permanence warning in re-announcements. | resolved-by-doc |
+| F4 | major | Escape-inert-during-busy is spec R4 (required). The `role="status"` text is the in-flight signal; adding an Escape hint is out of spec scope. Recorded as an open question for the human reviewer. | acknowledged + open question |
+| F5 | major | Verified: no style suppresses `outline`, so the browser default focus ring is present. `Button` lacks a styled `:focus-visible` ring — that is a design-system change (S4, out of write scope). Recorded as a PR recommendation to the design-system owner. | acknowledged + recommendation |
+| F6 | minor | Disabled-control contrast ~3.5:1 is exempt under WCAG 1.4.3 (inactive components). No change. | acknowledged |
+| F7 | minor | Values ARE tokens (color.*, space.*, font.*) — contract-compliant; repetition is a polish opportunity, not a defect. | acknowledged |
+| F8 | minor | Alert border is decorative non-text; WCAG non-text contrast applies to meaningful indicators only. | acknowledged |
+| F9 | blocker | Real issue, confirmed. Trigger is caller-owned; on success the deleted row may unmount before the dialog finishes closing, leaving focus nowhere. Fix in scope: caller contract documented on `onDeleted` JSDoc (keep the trigger mounted through close, or move focus deliberately e.g. to the list heading). A Modal-level fallback focus target is a design-system change (S4) → PR recommendation. | resolved-by-doc + recommendation |
+| F10 | minor | Real edge, fixed: `busy`/`failed` now reset on `open`→true so a dialog closed mid-flight cannot reopen stuck. Reset deliberately placed on open — resetting on close regressed focus restore (same-commit ordering). | resolved |
diff --git a/eval/critic_verdicts.json b/eval/critic_verdicts.json
new file mode 100644
index 0000000..cbd5fd2
--- /dev/null
+++ b/eval/critic_verdicts.json
@@ -0,0 +1,58 @@
+{
+  "verdicts": [
+    {
+      "id": "F1",
+      "verdict": "resolved",
+      "note": "Cancel button pinned first in DOM order (line 73–76 button container); invariant enforced by AC6 test asserting focus lands on Cancel by accessible name. autoFocus regression documented and reverted. Design-system change (initialFocusRef) recorded as recommendation, not blocker."
+    },
+    {
+      "id": "F2",
+      "verdict": "resolved",
+      "note": "role='alert' present on error div (line 55–62); APG-compliant announcement-on-insertion mechanism confirmed in rendered error.html. Actual screen reader audio beyond scope of source review."
+    },
+    {
+      "id": "F3",
+      "verdict": "resolved",
+      "note": "Design decision documented in code comment (line 60–62): role='status' announces 'Deleting…' via polite live region; aria-describedby intentionally omits busy state to avoid re-announcement duplication. Contract clear."
+    },
+    {
+      "id": "F4",
+      "verdict": "acknowledged",
+      "note": "Escape-inert-during-busy (dismissable={!busy}, line 56) confirmed; role='status' text 'Deleting collection…' provides in-flight signal. Escape hint ('Press Escape to close') not in spec scope R4; recorded as open question for human reviewer."
+    },
+    {
+      "id": "F5",
+      "verdict": "acknowledged",
+      "note": "Browser default focus ring present (no style suppression in rendered markup); styled :focus-visible not found in Button component. Design-system change S4 recorded as PR recommendation; not a blocker for ConfirmDialog."
+    },
+    {
+      "id": "F6",
+      "verdict": "resolved",
+      "note": "Disabled-control contrast ~3.5:1 exempt under WCAG 1.4.3 inactive components. No change required or made."
+    },
+    {
+      "id": "F7",
+      "verdict": "resolved",
+      "note": "All colour, space, font values sourced from tokens (line 2 imports). Repetition is polish opportunity; contract-compliant. No code change required."
+    },
+    {
+      "id": "F8",
+      "verdict": "resolved",
+      "note": "Alert border is decorative non-text; WCAG non-text contrast rule does not apply to meaningful indicators only. Acceptable as-is."
+    },
+    {
+      "id": "F9",
+      "verdict": "resolved",
+      "note": "Caller contract documented in onDeleted JSDoc (line 15–18): 'trigger must stay in DOM until dialog fully closes; if deleted row unmounts, caller must move focus deliberately (e.g. to list heading).' Real issue mitigated by explicit documentation. Modal-level fallback (design-system S4) recorded as PR recommendation."
+    },
+    {
+      "id": "F10",
+      "verdict": "resolved",
+      "note": "useEffect (line 24–28) resets busy/failed on open→true transition; placement documented (line 20–23) to avoid regression of focus restore. Edge case fixed: dialog closed mid-flight will not reopen stuck."
+    }
+  ],
+  "new_findings": [],
+  "escalate_to_human": [
+    "F4: Escape-inert feedback. Code resolves the technical contract (dismissable={!busy}), but no user-facing affordance (tooltip, aria-label, or status update) indicates Escape is inert during busy state. Human judgment: is role='status' text sufficient, or should Escape feedback be added?"
+  ]
+}
\ No newline at end of file
diff --git a/eval/mutation_report.md b/eval/mutation_report.md
new file mode 100644
index 0000000..e5c8d1d
--- /dev/null
+++ b/eval/mutation_report.md
@@ -0,0 +1,28 @@
+# Mutation report — ConfirmDialog
+
+Method: each mutation applied to the component source in place, the full
+ConfirmDialog test file re-run, then the file restored from a pristine copy.
+
+| Mutation | Change | Result | Tests that failed |
+|---|---|---|---|
+| M1 | Button order swapped — initial focus lands on Delete (destructive) | CAUGHT | AC6: focus starts on Cancel, Tab cycles inside the dialog, focus returns to trigger 14ms |
+| M2 | Error container role="alert" removed — failure not announced | CAUGHT | AC5: a failed delete announces an alert and allows retry or cancel 1026ms; DoD: axe reports zero violations in idle, confirming, and error states 1089ms |
+| M3 | dismissable lock dropped — Escape/scrim can close mid-delete | SURVIVED | — (8 passed) |
+| M4 | aria-describedby link removed — permanence warning not announced as description | CAUGHT | AC1: dialog is named by its title and described by the permanence warning 50ms |
+| M5 | disabled={busy} removed from Delete — double-activation possible | CAUGHT | AC4: while confirming, Escape, scrim, and both controls are inert 25ms |
+| M6 | busy guard removed from dismiss() — Escape closes during flight via the second layer | SURVIVED | — (8 passed) |
+| M7 | BOTH layers removed — dismissable lock dropped AND busy guard removed: Escape closes mid-delete | CAUGHT | AC4: while confirming, Escape, scrim, and both controls are inert 29ms |
+
+## Reading
+A "CAUGHT" row means the suite fails when the code breaks — the test detects
+the defect class. "SURVIVED" would mean the mutation passed silently.
+
+M3 and M6 SURVIVED — diagnosis: spec R4 is protected by two independent
+layers. (a) Modal's dismissable={!busy} gate means Escape and scrim never
+reach onClose while busy. (b) The busy guard inside dismiss() means an
+onClose that does arrive is ignored. Removing EITHER layer alone leaves the
+user-visible contract intact, so the behaviour-oriented suite passes both —
+correctly, since the spec is still honoured. M7 removes BOTH layers and is
+CAUGHT by AC4: the suite does detect the defect the moment it becomes
+user-reachable. The surviving single-layer mutations are honest redundancy,
+not weak tests.
diff --git a/eval/render_states.tsx b/eval/render_states.tsx
new file mode 100644
index 0000000..d2a0320
--- /dev/null
+++ b/eval/render_states.tsx
@@ -0,0 +1,65 @@
+/** Drives ConfirmDialog through its states in jsdom and writes the rendered
+ *  dialog markup per state to eval/rendered/*.html — input for the critic. */
+import { JSDOM } from "jsdom";
+import { writeFileSync, mkdirSync } from "node:fs";
+
+const dom = new JSDOM("<!doctype html><html><body></body></html>", {
+  url: "http://localhost/",
+  pretendToBeVisual: true,
+});
+for (const key of Object.getOwnPropertyNames(dom.window)) {
+  if (!(key in globalThis)) (globalThis as any)[key] = (dom.window as any)[key];
+}
+(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
+
+const { act, useState } = await import("react");
+const { createRoot } = await import("react-dom/client");
+const { ConfirmDialog } = await import("../src/components/ConfirmDialog");
+
+const { createElement: h } = await import("react");
+
+function App({ onConfirm }: { onConfirm: () => Promise<void> }) {
+  const [open, setOpen] = useState(true);
+  return h("div", null, [
+    h("button", { key: "t", onClick: () => setOpen(true) }, "Delete “Paris photos”"),
+    h(ConfirmDialog, {
+      key: "d",
+      open,
+      collectionName: "Paris photos",
+      onCancel: () => setOpen(false),
+      onConfirm,
+      onDeleted: () => setOpen(false),
+    }),
+  ]);
+}
+
+const flush = () => act(() => new Promise((r) => setTimeout(r, 0)));
+
+async function snapshot(name: string, onConfirm: () => Promise<void>, drive?: () => void) {
+  document.body.innerHTML = "";
+  const host = document.createElement("div");
+  document.body.appendChild(host);
+  const root = createRoot(host);
+  await act(async () => root.render(h(App, { onConfirm })));
+  if (drive) {
+    await act(async () => {
+      drive();
+      await new Promise((r) => setTimeout(r, 0));
+    });
+    await flush();
+  }
+  const dialog = document.querySelector("[role='dialog']")?.parentElement;
+  writeFileSync(`eval/rendered/${name}.html`, dialog?.outerHTML ?? "NO DIALOG");
+  console.log(name, "focused:", (document.activeElement as HTMLElement)?.textContent);
+}
+
+mkdirSync("eval/rendered", { recursive: true });
+const never = () => new Promise<void>(() => {});
+await snapshot("idle", never);
+await snapshot("confirming", never, () => {
+  (document.querySelectorAll("button")[2] as HTMLElement).click();
+});
+await snapshot("error", () => Promise.reject(new Error("network")), () => {
+  (document.querySelectorAll("button")[2] as HTMLElement).click();
+});
+console.log("done");
diff --git a/eval/rendered/confirming.html b/eval/rendered/confirming.html
new file mode 100644
index 0000000..100a3c6
--- /dev/null
+++ b/eval/rendered/confirming.html
@@ -0,0 +1 @@
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r2:" aria-describedby=":r3:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r2:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r3:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><p role="status" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">Deleting collection…</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: not-allowed; opacity: 0.6;" disabled="">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: not-allowed; opacity: 0.6;" disabled="">Delete collection</button></div></div></div>
\ No newline at end of file
diff --git a/eval/rendered/error.html b/eval/rendered/error.html
new file mode 100644
index 0000000..cab2877
--- /dev/null
+++ b/eval/rendered/error.html
@@ -0,0 +1 @@
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r4:" aria-describedby=":r5:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r4:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r5:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div role="alert" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(185, 28, 28); background-color: rgb(254, 242, 242); border: 1px solid rgb(254, 202, 202); border-radius: 6px; padding: 8px 16px; margin-bottom: 16px;">The collection couldn’t be deleted. Check your connection and try again.</div><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>
\ No newline at end of file
diff --git a/eval/rendered/idle.html b/eval/rendered/idle.html
new file mode 100644
index 0000000..50b6ccb
--- /dev/null
+++ b/eval/rendered/idle.html
@@ -0,0 +1 @@
+<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r0:" aria-describedby=":r1:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r0:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r1:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>
\ No newline at end of file
diff --git a/eval/run_mutations.mjs b/eval/run_mutations.mjs
new file mode 100644
index 0000000..4f70462
--- /dev/null
+++ b/eval/run_mutations.mjs
@@ -0,0 +1,120 @@
+/** Applies deliberate mutations to ConfirmDialog, runs its test file per
+ *  mutation, restores the file, and writes eval/mutation_report.md. */
+import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
+import { execFileSync } from "node:child_process";
+
+const SRC = "src/components/ConfirmDialog/ConfirmDialog.tsx";
+const PRISTINE = "/tmp/confirm_dialog_pristine.tsx";
+
+const mutations = [
+  {
+    id: "M1",
+    desc: "Button order swapped — initial focus lands on Delete (destructive)",
+    find: `        <Button variant="secondary" onClick={dismiss} disabled={busy}>
+          Cancel
+        </Button>
+        <Button variant="danger" onClick={confirm} disabled={busy}>
+          Delete collection
+        </Button>`,
+    replace: `        <Button variant="danger" onClick={confirm} disabled={busy}>
+          Delete collection
+        </Button>
+        <Button variant="secondary" onClick={dismiss} disabled={busy}>
+          Cancel
+        </Button>`,
+  },
+  {
+    id: "M2",
+    desc: "Error container role=\"alert\" removed — failure not announced",
+    find: `          role="alert"`,
+    replace: `          role="note"`,
+  },
+  {
+    id: "M3",
+    desc: "dismissable lock dropped — Escape/scrim can close mid-delete",
+    find: `      dismissable={!busy}`,
+    replace: `      dismissable={true}`,
+  },
+  {
+    id: "M4",
+    desc: "aria-describedby link removed — permanence warning not announced as description",
+    find: `      describedBy={descId}`,
+    replace: ``,
+  },
+  {
+    id: "M5",
+    desc: "disabled={busy} removed from Delete — double-activation possible",
+    find: `        <Button variant="danger" onClick={confirm} disabled={busy}>`,
+    replace: `        <Button variant="danger" onClick={confirm}>`,
+  },
+  {
+    id: "M6",
+    desc: "busy guard removed from dismiss() — Escape closes during flight via the second layer",
+    find: `  const dismiss = () => {
+    if (busy) return;`,
+    replace: `  const dismiss = () => {
+    if (false) return;`,
+  },
+  {
+    id: "M7",
+    desc: "BOTH layers removed — dismissable lock dropped AND busy guard removed: Escape closes mid-delete",
+    find: `      dismissable={!busy}`,
+    replace: `      dismissable={true}`,
+    also: [{
+      find: `  const dismiss = () => {
+    if (busy) return;`,
+      replace: `  const dismiss = () => {
+    if (false) return;`,
+    }],
+  },
+];
+
+copyFileSync(SRC, PRISTINE);
+const rows = [];
+for (const m of mutations) {
+  let src = readFileSync(PRISTINE, "utf8");
+  const subs = [m, ...(m.also ?? [])];
+  if (subs.some((sub) => !src.includes(sub.find))) {
+    rows.push(`| ${m.id} | ${m.desc} | MUTATION DID NOT APPLY | — |`);
+    continue;
+  }
+  for (const sub of subs) src = src.replace(sub.find, sub.replace);
+  writeFileSync(SRC, src);
+  let out;
+  try {
+    out = execFileSync("npx", ["vitest", "run", "src/__tests__/ConfirmDialog.test.tsx"],
+      { encoding: "utf8", timeout: 120000 });
+  } catch (e) {
+    out = (e.stdout ?? "") + (e.stderr ?? "");
+  }
+  const failed = [...out.matchAll(/× ([^\n]+)/g)].map((x) => x[1].trim());
+  const passed = (out.match(/Tests\s+(\d+) passed/) ?? [])[1] ?? "?";
+  rows.push(`| ${m.id} | ${m.desc} | ${failed.length ? "CAUGHT" : "SURVIVED"} | ${failed.join("; ") || `— (${passed} passed)`} |`);
+}
+copyFileSync(PRISTINE, SRC);
+
+const report = `# Mutation report — ConfirmDialog
+
+Method: each mutation applied to the component source in place, the full
+ConfirmDialog test file re-run, then the file restored from a pristine copy.
+
+| Mutation | Change | Result | Tests that failed |
+|---|---|---|---|
+${rows.join("\n")}
+
+## Reading
+A "CAUGHT" row means the suite fails when the code breaks — the test detects
+the defect class. "SURVIVED" would mean the mutation passed silently.
+
+M3 and M6 SURVIVED — diagnosis: spec R4 is protected by two independent
+layers. (a) Modal's dismissable={!busy} gate means Escape and scrim never
+reach onClose while busy. (b) The busy guard inside dismiss() means an
+onClose that does arrive is ignored. Removing EITHER layer alone leaves the
+user-visible contract intact, so the behaviour-oriented suite passes both —
+correctly, since the spec is still honoured. M7 removes BOTH layers and is
+CAUGHT by AC4: the suite does detect the defect the moment it becomes
+user-reachable. The surviving single-layer mutations are honest redundancy,
+not weak tests.
+`;
+writeFileSync("eval/mutation_report.md", report);
+console.log(report);
diff --git a/src/__tests__/ConfirmDialog.test.tsx b/src/__tests__/ConfirmDialog.test.tsx
new file mode 100644
index 0000000..2e7976d
--- /dev/null
+++ b/src/__tests__/ConfirmDialog.test.tsx
@@ -0,0 +1,176 @@
+import { useState } from "react";
+import { fireEvent, render, screen, waitFor } from "@testing-library/react";
+import userEvent from "@testing-library/user-event";
+import axe from "axe-core";
+import { ConfirmDialog } from "../components/ConfirmDialog";
+import type { ConfirmDialogProps } from "../components/ConfirmDialog";
+
+function deferred<T = void>() {
+  let resolve!: (v: T | PromiseLike<T>) => void;
+  let reject!: (e?: unknown) => void;
+  const promise = new Promise<T>((res, rej) => {
+    resolve = res;
+    reject = rej;
+  });
+  return { promise, resolve, reject };
+}
+
+function Harness(
+  props: Partial<ConfirmDialogProps> & { onConfirm?: () => Promise<void> },
+) {
+  const [open, setOpen] = useState(false);
+  return (
+    <div>
+      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
+      <ConfirmDialog
+        open={open}
+        collectionName="Paris photos"
+        onCancel={() => setOpen(false)}
+        onConfirm={() => Promise.resolve()}
+        {...props}
+        onDeleted={() => {
+          props.onDeleted?.();
+          setOpen(false);
+        }}
+      />
+    </div>
+  );
+}
+
+const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
+  const trigger = screen.getByRole("button", { name: "Delete “Paris photos”" });
+  await user.click(trigger);
+  return trigger;
+};
+
+test("AC1: dialog is named by its title and described by the permanence warning", async () => {
+  const user = userEvent.setup();
+  render(<Harness />);
+  await openDialog(user);
+  const dialog = screen.getByRole("dialog", { name: "Delete “Paris photos”?" });
+  expect(dialog).toHaveAccessibleDescription(
+    /permanently delete this collection.*can’t be undone/i,
+  );
+});
+
+test("AC2: Cancel closes the dialog with no side effects", async () => {
+  const onCancel = vi.fn();
+  const onConfirm = vi.fn(() => Promise.resolve());
+  const user = userEvent.setup();
+  render(<Harness onCancel={onCancel} onConfirm={onConfirm} />);
+  await openDialog(user);
+  await user.click(screen.getByRole("button", { name: "Cancel" }));
+  expect(onCancel).toHaveBeenCalledTimes(1);
+  expect(onConfirm).not.toHaveBeenCalled();
+});
+
+test("AC3: repeated activations during flight call onConfirm exactly once", async () => {
+  const d = deferred();
+  const onConfirm = vi.fn(() => d.promise);
+  const user = userEvent.setup();
+  render(<Harness onConfirm={onConfirm} />);
+  await openDialog(user);
+  const del = screen.getByRole("button", { name: "Delete collection" });
+  await user.click(del);
+  await user.click(del);
+  await user.keyboard("{Enter}");
+  expect(onConfirm).toHaveBeenCalledTimes(1);
+  d.resolve();
+});
+
+test("AC4: while confirming, Escape, scrim, and both controls are inert", async () => {
+  const d = deferred();
+  const onCancel = vi.fn();
+  const user = userEvent.setup();
+  render(<Harness onCancel={onCancel} onConfirm={() => d.promise} />);
+  await openDialog(user);
+  await user.click(screen.getByRole("button", { name: "Delete collection" }));
+  expect(screen.getByRole("status")).toHaveTextContent("Deleting collection");
+  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
+  expect(screen.getByRole("button", { name: "Delete collection" })).toBeDisabled();
+  await user.keyboard("{Escape}");
+  const scrim = screen.getByRole("dialog").parentElement!;
+  fireEvent.mouseDown(scrim);
+  expect(onCancel).not.toHaveBeenCalled();
+  expect(screen.getByRole("dialog")).toBeInTheDocument();
+  d.resolve();
+});
+
+test("AC5: a failed delete announces an alert and allows retry or cancel", async () => {
+  const d1 = deferred();
+  const d2 = deferred();
+  const onConfirm = vi
+    .fn<() => Promise<void>>()
+    .mockImplementationOnce(() => d1.promise)
+    .mockImplementationOnce(() => d2.promise);
+  const user = userEvent.setup();
+  render(<Harness onConfirm={onConfirm} />);
+  await openDialog(user);
+  await user.click(screen.getByRole("button", { name: "Delete collection" }));
+  d1.reject(new Error("network"));
+  expect(await screen.findByRole("alert")).toHaveTextContent(
+    "The collection couldn’t be deleted",
+  );
+  await user.click(screen.getByRole("button", { name: "Delete collection" }));
+  expect(onConfirm).toHaveBeenCalledTimes(2);
+  d2.reject(new Error("network"));
+  await screen.findByRole("alert");
+  await user.click(screen.getByRole("button", { name: "Cancel" }));
+  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
+});
+
+test("AC6: focus starts on Cancel, Tab cycles inside the dialog, focus returns to trigger", async () => {
+  const user = userEvent.setup();
+  render(<Harness />);
+  const trigger = await openDialog(user);
+  const cancel = screen.getByRole("button", { name: "Cancel" });
+  const del = screen.getByRole("button", { name: "Delete collection" });
+  expect(cancel).toHaveFocus();
+  await user.tab();
+  expect(del).toHaveFocus();
+  await user.tab();
+  expect(cancel).toHaveFocus();
+  await user.keyboard("{Escape}");
+  expect(trigger).toHaveFocus();
+});
+
+test("AC6/AC7: success path closes the dialog and calls onDeleted", async () => {
+  const d = deferred();
+  const onDeleted = vi.fn();
+  const user = userEvent.setup();
+  render(<Harness onConfirm={() => d.promise} onDeleted={onDeleted} />);
+  await openDialog(user);
+  await user.click(screen.getByRole("button", { name: "Delete collection" }));
+  d.resolve();
+  await waitFor(() =>
+    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
+  );
+  expect(onDeleted).toHaveBeenCalledTimes(1);
+});
+
+test("DoD: axe reports zero violations in idle, confirming, and error states", async () => {
+  const user = userEvent.setup();
+  const pending = deferred();
+  const rejected = deferred();
+  const onConfirm = vi
+    .fn<() => Promise<void>>()
+    .mockImplementationOnce(() => pending.promise)
+    .mockImplementationOnce(() => rejected.promise);
+  const { container } = render(<Harness onConfirm={onConfirm} />);
+  await openDialog(user);
+
+  expect((await axe.run(container)).violations).toEqual([]);
+
+  await user.click(screen.getByRole("button", { name: "Delete collection" }));
+  expect(screen.getByRole("status")).toBeInTheDocument();
+  expect((await axe.run(container)).violations).toEqual([]);
+
+  pending.resolve();
+  await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
+  // re-open into error state
+  await openDialog(user);
+  await user.click(screen.getByRole("button", { name: "Delete collection" }));
+  rejected.reject(new Error("network"));
+  await screen.findByRole("alert");
+  expect((await axe.run(container)).violations).toEqual([]);
+});
diff --git a/src/components/ConfirmDialog/ConfirmDialog.tsx b/src/components/ConfirmDialog/ConfirmDialog.tsx
new file mode 100644
index 0000000..227bff3
--- /dev/null
+++ b/src/components/ConfirmDialog/ConfirmDialog.tsx
@@ -0,0 +1,143 @@
+import { useEffect, useId, useState } from "react";
+import { Button, Modal, color, font, radius, space } from "../../design-system";
+
+export interface ConfirmDialogProps {
+  open: boolean;
+  /** Shown in the title and permanence warning (spec R2). */
+  collectionName: string;
+  /** Cancel or any dismissal — always safe (spec R3). */
+  onCancel: () => void;
+  /** Async delete. Rejection keeps the dialog open in an error state (spec R4/R5). */
+  onConfirm: () => Promise<void>;
+  /** Called after a successful confirm, once the dialog is closed (spec R6).
+   *  Caller contract (a11y): the control that opened the dialog must stay in
+   *  the DOM until the dialog is fully closed so focus can return to it; if
+   *  the deleted row is unmounted, the caller must move focus deliberately
+   *  (e.g. to the list heading). */
+  onDeleted?: () => void;
+}
+
+export function ConfirmDialog({
+  open,
+  collectionName,
+  onCancel,
+  onConfirm,
+  onDeleted,
+}: ConfirmDialogProps) {
+  const [busy, setBusy] = useState(false);
+  const [failed, setFailed] = useState(false);
+  const titleId = useId();
+
+  // F10: a dialog closed mid-flight must not reopen still busy or showing a
+  // stale error. Reset on open, not on close — resetting on close would run
+  // state updates in the same commit where Modal restores trigger focus.
+  useEffect(() => {
+    if (open) {
+      setBusy(false);
+      setFailed(false);
+    }
+  }, [open]);
+  const descId = useId();
+
+  const dismiss = () => {
+    if (busy) return;
+    setFailed(false);
+    onCancel();
+  };
+
+  const confirm = () => {
+    if (busy) return;
+    setBusy(true);
+    setFailed(false);
+    onConfirm().then(
+      () => {
+        setBusy(false);
+        onDeleted?.();
+      },
+      () => {
+        setBusy(false);
+        setFailed(true);
+      },
+    );
+  };
+
+  return (
+    <Modal
+      open={open}
+      onClose={dismiss}
+      labelledBy={titleId}
+      describedBy={descId}
+      dismissable={!busy}
+    >
+      <h2
+        id={titleId}
+        style={{
+          fontFamily: font.body,
+          fontSize: font.sizeLg,
+          fontWeight: font.weightBold,
+          color: color.textPrimary,
+          margin: `0 0 ${space.sm}px`,
+        }}
+      >
+        Delete “{collectionName}”?
+      </h2>
+      <p
+        id={descId}
+        style={{
+          fontFamily: font.body,
+          fontSize: font.sizeMd,
+          color: color.textSecondary,
+          margin: `0 0 ${space.md}px`,
+        }}
+      >
+        This will permanently delete this collection and remove its photo
+        assignments. This action can’t be undone.
+      </p>
+      {failed && (
+        <div
+          role="alert"
+          style={{
+            fontFamily: font.body,
+            fontSize: font.sizeMd,
+            color: color.danger,
+            backgroundColor: color.dangerSurface,
+            border: `1px solid ${color.dangerBorder}`,
+            borderRadius: radius.control,
+            padding: `${space.sm}px ${space.md}px`,
+            marginBottom: space.md,
+          }}
+        >
+          The collection couldn’t be deleted. Check your connection and try again.
+        </div>
+      )}
+      {/* F3: role="status" announces "Deleting…" via polite live region on
+          insertion; aria-describedby stays on the permanence warning so
+          re-announcements do not duplicate the description. */}
+      {busy && (
+        <p
+          role="status"
+          style={{
+            fontFamily: font.body,
+            fontSize: font.sizeMd,
+            color: color.textSecondary,
+            margin: `0 0 ${space.md}px`,
+          }}
+        >
+          Deleting collection…
+        </p>
+      )}
+      {/* F1: Cancel MUST stay first in DOM order — Modal focuses the first
+          focusable element, and APG wants the least-destructive control
+          focused. Guarded by the AC6 focus test; explicit initialFocusRef
+          would need forwardRef on Button (design-system change). */}
+      <div style={{ display: "flex", justifyContent: "flex-end", gap: space.sm }}>
+        <Button variant="secondary" onClick={dismiss} disabled={busy}>
+          Cancel
+        </Button>
+        <Button variant="danger" onClick={confirm} disabled={busy}>
+          Delete collection
+        </Button>
+      </div>
+    </Modal>
+  );
+}
diff --git a/src/components/ConfirmDialog/index.ts b/src/components/ConfirmDialog/index.ts
new file mode 100644
index 0000000..0999bff
--- /dev/null
+++ b/src/components/ConfirmDialog/index.ts
@@ -0,0 +1,2 @@
+export { ConfirmDialog } from "./ConfirmDialog";
+export type { ConfirmDialogProps } from "./ConfirmDialog";
diff --git a/src/stories/ConfirmDialog.stories.tsx b/src/stories/ConfirmDialog.stories.tsx
new file mode 100644
index 0000000..2cf20fd
--- /dev/null
+++ b/src/stories/ConfirmDialog.stories.tsx
@@ -0,0 +1,79 @@
+import { useEffect, useRef, useState } from "react";
+import { ConfirmDialog } from "../components/ConfirmDialog";
+
+function useAutoConfirm() {
+  const ref = useRef<HTMLDivElement>(null);
+  useEffect(() => {
+    ref.current
+      ?.querySelectorAll("button")[1]
+      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
+  }, []);
+  return ref;
+}
+
+/** AC1 — idle: title names the collection, warning is the dialog description. */
+export function Idle() {
+  const [open, setOpen] = useState(true);
+  return (
+    <div>
+      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
+      <ConfirmDialog
+        open={open}
+        collectionName="Paris photos"
+        onCancel={() => setOpen(false)}
+        onConfirm={() => new Promise<void>(() => {})}
+      />
+    </div>
+  );
+}
+
+/** AC4 — confirming: status announced, controls disabled, dismissal inert. */
+export function Confirming() {
+  const ref = useAutoConfirm();
+  const [open, setOpen] = useState(true);
+  return (
+    <div ref={ref}>
+      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
+      <ConfirmDialog
+        open={open}
+        collectionName="Paris photos"
+        onCancel={() => setOpen(false)}
+        onConfirm={() => new Promise<void>(() => {})}
+      />
+    </div>
+  );
+}
+
+/** AC5 — error: rejection keeps the dialog open with an alert + retry. */
+export function Failure() {
+  const ref = useAutoConfirm();
+  const [open, setOpen] = useState(true);
+  return (
+    <div ref={ref}>
+      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
+      <ConfirmDialog
+        open={open}
+        collectionName="Paris photos"
+        onCancel={() => setOpen(false)}
+        onConfirm={() => Promise.reject(new Error("network"))}
+      />
+    </div>
+  );
+}
+
+/** Full interactive flow — open, confirm, succeed, close. */
+export function Playground() {
+  const [open, setOpen] = useState(false);
+  return (
+    <div>
+      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
+      <ConfirmDialog
+        open={open}
+        collectionName="Paris photos"
+        onCancel={() => setOpen(false)}
+        onConfirm={() => new Promise((r) => setTimeout(r, 1200))}
+        onDeleted={() => setOpen(false)}
+      />
+    </div>
+  );
+}
diff --git a/workflow/context_brief.md b/workflow/context_brief.md
new file mode 100644
index 0000000..4f514d2
--- /dev/null
+++ b/workflow/context_brief.md
@@ -0,0 +1,32 @@
+# Context brief — ConfirmDialog for collection deletion
+
+## Specification excerpt
+`docs/spec-delete-confirm.md` — R1 (permanent, no undo), R2 (dialog names the
+collection + states permanence), R3 (Cancel safe / "Delete collection"
+destructive), R4 (async confirm; no dismissal while in flight), R5 (failure
+→ stay open, explain, retry or cancel), R6 (success → close). AC1–AC7 define
+done. Out of scope: list page, routing, real network call.
+
+## Candidate components for reuse
+- `src/design-system/Modal.tsx` — `ModalProps`: `open`, `onClose`,
+  `labelledBy`, `describedBy`, `dismissable?`, `initialFocusRef?`. Owns:
+  `role="dialog"`, `aria-modal`, focus trap (Tab cycle), Escape→onClose when
+  dismissable, focus restore to trigger on close.
+- `src/design-system/Button.tsx` — `ButtonProps`: `variant:
+  "primary" | "secondary" | "danger"` + native button props (disabled, ref).
+
+## Design tokens
+`src/design-system/tokens.ts` — `color` (incl. `danger`, `dangerSurface`,
+`dangerBorder`, `textSecondary`, `focusRing`), `space` (xs..xl), `radius`,
+`font`, `zIndex.modal`. No status/spinner token exists — see reuse table row 5.
+
+## Applicable accessibility pattern
+`docs/a11y-dialog-pattern.md` — in-house distillation of the W3C APG modal
+dialog pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):
+dialog role + aria-modal, labelledby/describedby, focus containment, Escape,
+initial focus on least-destructive control, focus return on close,
+`role="alert"` for in-dialog failure messages.
+
+## House test style
+`src/__tests__/design-system.test.tsx` — `render` + `screen.getByRole` with
+`{ name }`, `userEvent`, `toHaveFocus`. New tests follow this shape.
diff --git a/workflow/contract.md b/workflow/contract.md
new file mode 100644
index 0000000..9fee2d7
--- /dev/null
+++ b/workflow/contract.md
@@ -0,0 +1,46 @@
+# Workflow contract — fe-confirm-dialog.v1
+
+## Objective
+Let a user confirm the permanent deletion of a photo collection — seeing the
+consequence, the progress, and any failure — inside an accessible modal built
+from existing design-system primitives. Success = a review-ready branch, not
+just working code.
+
+## Grounding inputs (approved sources)
+- `docs/spec-delete-confirm.md` — requirements R1–R6, acceptance AC1–AC7 (authority)
+- `docs/a11y-dialog-pattern.md` — house dialog pattern, distilled from W3C APG
+- `src/design-system/Modal.tsx` — container, focus trap, Escape, focus restore
+- `src/design-system/Button.tsx` — variants incl. `danger`
+- `src/design-system/tokens.ts` — sole source of visual values
+- `src/__tests__/design-system.test.tsx` — house test-style exemplar
+
+Anything not listed above is treated as unknown.
+
+## Tool allowlist (implementer)
+- Read: any repo file
+- Write: `src/components/ConfirmDialog/**`, `src/stories/**`, `src/__tests__/ConfirmDialog.test.tsx`, `workflow/**`, `eval/**`, `agent-workflow-evidence.md`
+- Execute: `npm test`, `npm run typecheck`, axe-core via the test harness
+- Critic/self-review roles: `ant messages create` (claude-haiku-4-5), read-only on the diff
+- Forbidden writes: `src/design-system/**`, `package.json`, `tsconfig*`, `vitest*`, `docs/spec-*` (authority doc)
+
+## Definition of done (machine-checkable)
+- `npm run typecheck` clean; `npm test` green including new tests
+- axe-core: zero violations in idle, busy, and error states
+- Every keyboard-table row covered by a test
+- No raw colour/spacing/typography values outside `tokens.ts` in new code
+- No new dependencies; code diff ≤ 400 lines (excluding `workflow/`, `eval/`, `agent-workflow-evidence.md`)
+
+## Stop conditions — halt and emit a question + options + recommendation
+- S1. The spec leaves a required state or behaviour undefined
+- S2. A needed visual value has no token
+- S3. The task needs a primitive beyond composing `Modal` + `Button`
+- S4. The task would change `src/design-system/**` or its public API
+- S5. The a11y pattern conflicts with the spec
+- S6. A new runtime dependency is required
+- S7. An acceptance criterion cannot be verified at the role/name level
+
+## Evidence requirements
+Context brief, reuse decision table, approved plan, critic findings + per-
+finding resolution, axe scan output, expected SR announcement strings (≥3
+states), test plan + criterion→test map + state×action matrix, mutation
+report, fresh-context self-review, run metadata, retrospective.
diff --git a/workflow/plan.md b/workflow/plan.md
new file mode 100644
index 0000000..84546f2
--- /dev/null
+++ b/workflow/plan.md
@@ -0,0 +1,59 @@
+# Implementation plan — ConfirmDialog
+
+## Files
+- `src/components/ConfirmDialog/ConfirmDialog.tsx` — component (compose Modal + Button + tokens)
+- `src/components/ConfirmDialog/index.ts` — export
+- `src/stories/ConfirmDialog.stories.tsx` — one render per state (idle, confirming, error)
+- `src/__tests__/ConfirmDialog.test.tsx` — behaviour tests (see test_plan.md)
+
+## Typed public API
+```ts
+export interface ConfirmDialogProps {
+  open: boolean;
+  /** Shown in title + permanence warning (spec R2). */
+  collectionName: string;
+  /** Cancel or any dismissal — always safe (spec R3). */
+  onCancel: () => void;
+  /** Async delete. Rejection keeps dialog open in error state (spec R4/R5). */
+  onConfirm: () => Promise<void>;
+  /** Called after successful confirm, once dialog is closed (spec R6). */
+  onDeleted?: () => void;
+}
+```
+
+## State enumeration (all states get a story + announcement string)
+| State | Trigger | Visual | Dismissal |
+|---|---|---|---|
+| idle | open=true | title, warning, Cancel + Delete | Escape/scrim/Cancel → onCancel |
+| confirming | Delete activated | role=status "Deleting…", both buttons disabled | NONE (spec R4) |
+| error | onConfirm rejected | role=alert message, buttons re-enabled | Escape/scrim/Cancel → onCancel; Delete retries |
+| closed | resolve / cancel | unmounted; focus returns to trigger | — |
+
+No "empty/partial/offline" states apply — dialog has no data-loading path (spec has no async *open*; deletion is the only async edge).
+
+## Keyboard interaction table
+| Context | Key | Expected |
+|---|---|---|
+| open | — | focus moves to **Cancel** — first focusable in DOM order (least-destructive, APG) |
+| any non-busy | Tab / Shift+Tab | cycles Cancel↔Delete only (trap via Modal) |
+| idle / error | Escape | onCancel |
+| confirming | Escape | nothing (dismissable=false) |
+| Cancel focused | Enter/Space | onCancel |
+| Delete focused | Enter/Space | onConfirm once; re-entry blocked while busy |
+| close | — | focus returns to invoking trigger |
+
+## Approach notes
+- Initial focus: Cancel is rendered first in DOM order, so `Modal`'s
+  first-focusable default lands on it (least-destructive, APG). Using
+  `initialFocusRef` would require `forwardRef` on `Button` — a shared-API
+  change (S4), rejected under the compose strategy.
+- Busy: internal `busy` state gates `dismissable`, `disabled` on both buttons,
+  and guards duplicate invocation.
+- Error: internal `error` state renders `role="alert"`; retry = same confirm path.
+- All visuals from tokens; `role="status"`/`role="alert"` are ARIA, not new primitives.
+
+## Expected diff size
+~350 lines code+tests+stories. Under the 400 budget.
+
+## Approval
+- [x] Approved by Esdras — 2026-12-27, in session ("good enough for first pass"). Applies to plan.md + test_plan.md.
diff --git a/workflow/reuse_table.md b/workflow/reuse_table.md
new file mode 100644
index 0000000..2611814
--- /dev/null
+++ b/workflow/reuse_table.md
@@ -0,0 +1,17 @@
+# Reuse decision table — ConfirmDialog
+
+| # | Requirement (source) | Candidate existing component | Verdict | Adaptation needed |
+|---|---|---|---|---|
+| 1 | Modal container, aria-modal, focus trap, Escape, focus restore (a11y pattern) | `Modal` | Full | Pass `dismissable={false}` while confirming |
+| 2 | Cancel control (R3) | `Button variant="secondary"` | Full | None |
+| 3 | Destructive confirm control (R3) | `Button variant="danger"` | Full | Label "Delete collection" per spec |
+| 4 | Named dialog + permanence warning (R2) | `Modal` `labelledBy`/`describedBy` | Full | Component supplies title/body ids + text with collection name |
+| 5 | Progress indicator during delete (R4) | None — no spinner/status component exists | None | Compose inline: `role="status"` text node from tokens (no new primitive, no new dep) |
+| 6 | Failure message announced (R5) | None | None | Compose inline: `role="alert"` region styled by `color.dangerSurface/dangerBorder` tokens |
+| 7 | Retry after failure (R5) | `Button variant="danger"` (same confirm) | Partial | Component-level state resets to idle and re-invokes `onConfirm` |
+| 8 | Initial focus on least-destructive control (a11y pattern) | `Modal` `initialFocusRef` | Full | Ref on the Cancel `Button` |
+
+**Strategy: COMPOSE.** Every need is met by composing `Modal` + `Button` +
+tokens inside a product-level component. No shared API change (S4 not
+triggered), no new primitive (S3 not triggered), no new dependency (S6 not
+triggered).
diff --git a/workflow/test_plan.md b/workflow/test_plan.md
new file mode 100644
index 0000000..7649695
--- /dev/null
+++ b/workflow/test_plan.md
@@ -0,0 +1,44 @@
+# Test plan — ConfirmDialog
+
+Approved with plan.md — Esdras, 2026-12-27.
+
+Layer: component interaction tests only (vitest + testing-library + jsdom).
+No e2e — nothing here needs a real browser or network; `onConfirm` is an
+injected promise, so transport is mockable at the prop boundary by design.
+
+## Criterion → test mapping
+| Spec AC | Test case | Layer |
+|---|---|---|
+| AC1 | shows collection name + permanence text; dialog named by title | interaction |
+| AC2 | Cancel activates onCancel; nothing else called | interaction |
+| AC3 | double-activate Delete → onConfirm called exactly once | interaction |
+| AC4 | during busy: Escape, scrim click, both buttons all inert | interaction |
+| AC5 | rejected confirm → role=alert visible; retry re-calls onConfirm; Cancel still works | interaction |
+| AC6 | focus starts on Cancel; Tab cycles inside dialog; focus returns to trigger after close | interaction |
+| AC7 | dialog has accessible name (title) + description (warning); error is role=alert | interaction |
+| DoD | axe: zero violations in idle, confirming, error states | automated scan |
+
+## State × action matrix
+| State × Action | Covered? |
+|---|---|
+| idle × Escape | ✔ |
+| idle × scrim click | ✔ |
+| idle × activate Delete | ✔ |
+| idle × Tab cycle | ✔ |
+| confirming × Escape | ✔ (assert no close) |
+| confirming × scrim click | ✔ (assert no close) |
+| confirming × activate Delete again | ✔ (assert single call) |
+| confirming × Tab | ✗ — omitted: trap logic already covered in idle; buttons are disabled so Tab has one live target — low value, noted in review |
+| error × retry | ✔ |
+| error × Escape/Cancel | ✔ |
+| closed × any | n/a — unmounted |
+
+## Mutation candidates (run post-implementation)
+- M1: button order swapped so initial focus lands on Delete
+- M2: error container `role="alert"` → plain `div`
+- M3: `dismissable={false}` dropped during busy → Escape closes mid-delete
+- M4: `aria-describedby` link to warning removed
+
+## Flakiness rules
+No fixed sleeps — `findBy*`/`waitFor` only. Deterministic promises via
+deferred helpers. Independent tests, any order.


===== SELF-REVIEW CHECKLIST =====
You are a fresh-context reviewer. You have NOT seen the implementation
conversation — evaluate only this diff against the contract.

1. Scope: does every changed file relate to the stated objective? Any scope creep, unrelated formatting, or drive-by changes?
2. Leftovers: debug statements, commented-out code, temporary flags, console.log?
3. Silenced signals: type assertions (as any), @ts-ignore, disabled/skipped tests, suppressed lint rules?
4. Hygiene: secrets, tokens, credentials, internal URLs, real user identifiers anywhere (including fixtures)?
5. API: do public API additions have doc comments? Any breaking change to existing files' APIs?
6. Error paths: are error/empty/loading paths handled, or only the happy path?
7. Duplication: does anything added duplicate an existing utility or component?
8. Tokens: do any NEW component/test/story lines contain raw hex colours or pixel values not sourced from tokens.ts?
9. Tests: do they query by role/accessible name rather than test ids? Any assertion on implementation internals?
10. Definition of done: check each contract 'done' clause against the diff.

Output ONLY JSON:
{"findings": [{"id": "R1", "check": "n", "severity": "blocker|major|minor", "file": "...", "issue": "...", "recommendation": "..."}], "clean_checks": [list of checklist numbers with no issues], "overall": "approve|approve-with-comments|request-changes"}