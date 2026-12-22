===== WORKFLOW CONTRACT (workflow/contract.md) =====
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


===== ACCESSIBILITY PATTERN REFERENCE (docs/a11y-dialog-pattern.md) =====
# House accessibility pattern: modal confirmation dialog

In-house reference, distilled from the W3C ARIA Authoring Practices Guide
(APG) modal dialog pattern:
https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

## Required semantics

- Container: `role="dialog"` (or `alertdialog` when the dialog alerts to a
  serious consequence — permitted for destructive confirmations) with
  `aria-modal="true"`.
- Name: `aria-labelledby` pointing at the visible title.
- Description: `aria-describedby` pointing at the visible body text so the
  permanence warning is announced with the dialog.
- Error feedback while the dialog is open: `role="alert"` so the failure is
  announced without moving focus.

## Required keyboard contract

| Key | Expected behaviour |
|---|---|
| Tab / Shift+Tab | Cycles focus through the dialog's controls only (trapped) |
| Escape | Closes the dialog (unless dismissal is disabled, e.g. async in flight) |
| Enter / Space | Activates the focused control |

## Focus rules

- On open: move focus into the dialog. For destructive confirmations, APG
  guidance is to focus the *least destructive* control — Cancel, not Delete.
- While open: focus must not leave the dialog for keyboard users.
- On close: return focus to the element that opened the dialog.

## Announcements a reviewer should expect

- Open: dialog role + title + body text announced.
- Error: alert content announced immediately on appearance.
- Close: focus back on the invoking control; its name announced.


===== COMPONENT SOURCE (src/components/ConfirmDialog/ConfirmDialog.tsx) =====
import { useId, useState } from "react";
import { Button, Modal, color, font, radius, space } from "../../design-system";

export interface ConfirmDialogProps {
  open: boolean;
  /** Shown in the title and permanence warning (spec R2). */
  collectionName: string;
  /** Cancel or any dismissal — always safe (spec R3). */
  onCancel: () => void;
  /** Async delete. Rejection keeps the dialog open in an error state (spec R4/R5). */
  onConfirm: () => Promise<void>;
  /** Called after a successful confirm, once the dialog is closed (spec R6). */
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


===== MODAL PRIMITIVE SOURCE (src/design-system/Modal.tsx) =====
import { useEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { color, radius, space, zIndex } from "./tokens";

export interface ModalProps {
  open: boolean;
  /** Called on Escape or scrim click. Ignored while dismissable is false. */
  onClose: () => void;
  /** id of the element that labels the dialog (aria-labelledby) */
  labelledBy: string;
  /** id of the element that describes the dialog (aria-describedby) */
  describedBy?: string;
  /** When false, Escape and scrim clicks do not dismiss (e.g. during async work). */
  dismissable?: boolean;
  /** Element that should receive focus when the dialog opens. Defaults to first focusable element. */
  initialFocusRef?: RefObject<HTMLElement>;
  children: ReactNode;
}

const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

export function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  dismissable = true,
  initialFocusRef,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  // Capture the trigger on open; restore focus on close.
  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement as HTMLElement | null;
      const target = initialFocusRef?.current ?? panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      target?.focus();
      return () => {
        restoreRef.current?.focus?.();
      };
    }
  }, [open, initialFocusRef]);

  // Escape key.
  useEffect(() => {
    if (!open || !dismissable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dismissable, onClose]);

  if (!open) return null;

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const items = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!items || items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: color.surfaceScrim,
        zIndex: zIndex.modal,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseDown={(e) => {
        if (dismissable && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onKeyDown={trapTab}
        style={{
          backgroundColor: color.surface,
          borderRadius: radius.surface,
          padding: space.lg,
          maxWidth: 420,
          width: "90%",
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
        }}
      >
        {children}
      </div>
    </div>
  );
}


===== RENDERED MARKUP — idle (focus starts on Cancel) (eval/rendered/idle.html) =====
<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r0:" aria-describedby=":r1:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r0:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r1:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>

===== RENDERED MARKUP — confirming (async delete in flight) (eval/rendered/confirming.html) =====
<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r2:" aria-describedby=":r3:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r2:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r3:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><p role="status" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">Deleting collection…</p><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: not-allowed; opacity: 0.6;" disabled="">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: not-allowed; opacity: 0.6;" disabled="">Delete collection</button></div></div></div>

===== RENDERED MARKUP — error (delete failed, retry available) (eval/rendered/error.html) =====
<div style="position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;"><div role="dialog" aria-modal="true" aria-labelledby=":r4:" aria-describedby=":r5:" style="background-color: rgb(255, 255, 255); border-radius: 12px; padding: 24px; max-width: 420px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.25);"><h2 id=":r4:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 16px; font-weight: 600; color: rgb(15, 23, 42); margin: 0px 0px 8px;">Delete “Paris photos”?</h2><p id=":r5:" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(71, 85, 105); margin: 0px 0px 16px;">This will permanently delete this collection and remove its photo assignments. This action can’t be undone.</p><div role="alert" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; color: rgb(185, 28, 28); background-color: rgb(254, 242, 242); border: 1px solid rgb(254, 202, 202); border-radius: 6px; padding: 8px 16px; margin-bottom: 16px;">The collection couldn’t be deleted. Check your connection and try again.</div><div style="display: flex; justify-content: flex-end; gap: 8px;"><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(203, 213, 225); background-color: rgb(255, 255, 255); color: rgb(15, 23, 42); cursor: pointer; opacity: 1;">Cancel</button><button type="button" style="font-family: system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; border: 1px solid rgb(185, 28, 28); background-color: rgb(185, 28, 28); color: rgb(255, 255, 255); cursor: pointer; opacity: 1;">Delete collection</button></div></div></div>

===== KEYBOARD CONTRACT (from approved plan) =====
- open: focus moves to Cancel (least-destructive control, APG guidance)
- Tab / Shift+Tab: cycles between Cancel and Delete only (focus trap)
- Escape (idle/error): calls onCancel and closes; Escape (confirming): inert
- Enter/Space: activates focused control; Delete blocked from re-entry while busy
- close: focus returns to the invoking trigger button


===== REVIEW TASK =====
You are the accessibility critic for this change (fresh context — you have not
seen the implementation conversation). Evaluate the component against the
pattern reference and keyboard contract. Consider: semantics (roles, names,
descriptions, live regions), keyboard/focus behaviour visible in markup and
code, announcement behaviour per state, contrast values in inline styles, and
regression risk for the destructive action.

Rules: every finding must cite a specific element/attribute or line; give
severity (blocker/major/minor) with a one-line user-impact rationale; end with
a `not_evaluated` list of things you could not verify from these inputs.

Output ONLY JSON:
{"findings": [{"id": "F1", "severity": "...", "element": "...",
  "rule": "...", "issue": "...", "recommendation": "..."}],
 "not_evaluated": ["..."],
 "announcement_strings": {"idle": "...", "confirming": "...", "error": "..."}}