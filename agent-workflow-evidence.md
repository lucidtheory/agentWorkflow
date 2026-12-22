# Agent workflow evidence — ConfirmDialog (irreversible delete)

One bounded frontend ticket delivered end-to-end through a documented,
multi-step agent workflow. Contract `fe-confirm-dialog.v1`; implementer
agent: Devin (SWE-2 High); accessibility critic + fresh-context reviewer:
claude-haiku-4-5-20251001 (separate role, separate context); human gate:
Esdras (plan approval + escalation decisions E1/E2).

Contents, in rubric order: workflow contract → context brief → reuse table →
approved plan → critic loop → test plan/results → mutations → self-review →
run metadata → retrospective. Literal contents of every named artifact are
inlined below, not described.

---

## 1. Workflow contract

```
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
```

## 2. Context brief

```
# Context brief — ConfirmDialog for collection deletion

## Specification excerpt
`docs/spec-delete-confirm.md` — R1 (permanent, no undo), R2 (dialog names the
collection + states permanence), R3 (Cancel safe / "Delete collection"
destructive), R4 (async confirm; no dismissal while in flight), R5 (failure
→ stay open, explain, retry or cancel), R6 (success → close). AC1–AC7 define
done. Out of scope: list page, routing, real network call.

## Candidate components for reuse
- `src/design-system/Modal.tsx` — `ModalProps`: `open`, `onClose`,
  `labelledBy`, `describedBy`, `dismissable?`, `initialFocusRef?`. Owns:
  `role="dialog"`, `aria-modal`, focus trap (Tab cycle), Escape→onClose when
  dismissable, focus restore to trigger on close.
- `src/design-system/Button.tsx` — `ButtonProps`: `variant:
  "primary" | "secondary" | "danger"` + native button props (disabled, ref).

## Design tokens
`src/design-system/tokens.ts` — `color` (incl. `danger`, `dangerSurface`,
`dangerBorder`, `textSecondary`, `focusRing`), `space` (xs..xl), `radius`,
`font`, `zIndex.modal`. No status/spinner token exists — see reuse table row 5.

## Applicable accessibility pattern
`docs/a11y-dialog-pattern.md` — in-house distillation of the W3C APG modal
dialog pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/):
dialog role + aria-modal, labelledby/describedby, focus containment, Escape,
initial focus on least-destructive control, focus return on close,
`role="alert"` for in-dialog failure messages.

## House test style
`src/__tests__/design-system.test.tsx` — `render` + `screen.getByRole` with
`{ name }`, `userEvent`, `toHaveFocus`. New tests follow this shape.
```

## 3. Reuse decision table

```
# Reuse decision table — ConfirmDialog

Every spec requirement R1–R6 plus the a11y-pattern requirements, mapped.

| # | Requirement (source) | Candidate existing component | Verdict | Adaptation needed |
|---|---|---|---|---|
| 1 | R1/R2 — dialog names the collection and states permanence | `Modal` `labelledBy`/`describedBy` | Full | Component supplies title/body ids + text including collection name |
| 2 | R2 — modal container, aria-modal, focus trap, Escape, focus restore (a11y pattern) | `Modal` | Full | Pass `dismissable={false}` while confirming |
| 3 | R3 — Cancel control, always safe | `Button variant="secondary"` | Full | Wired to `onCancel` |
| 4 | R3 — destructive confirm labelled per spec | `Button variant="danger"` | Full | Label "Delete collection" |
| 5 | R4 — progress indication during async delete | None — no spinner/status component exists | None | Compose inline: `role="status"` text node from tokens (no new primitive, no new dep) |
| 6 | R4 — dismissal impossible while in flight | `Modal` `dismissable` prop | Partial | Component gates Escape/scrim via `dismissable={!busy}` AND guards activation in `dismiss()`; controls switched to `aria-disabled` after E1 so focus stays trapped |
| 7 | R5 — failure explained + announced | None | None | Compose inline: `role="alert"` region styled by `dangerSurface/dangerBorder` tokens |
| 8 | R5 — retry or cancel after failure | `Button variant="danger"` (same confirm control) | Partial | Component state resets to idle and re-invokes `onConfirm` |
| 9 | R6 — success closes the dialog | `Modal` unmount on `open=false` | Full | `onDeleted` callback lets the host close; focus restore is Modal-owned |
| 10 | a11y — initial focus on least-destructive control | `Modal` first-focusable default | Partial | `initialFocusRef` would need `forwardRef` on `Button` (S4) — pinned by DOM order + AC6 test instead |

**Strategy: COMPOSE.** Every need is met by composing `Modal` + `Button` +
tokens inside a product-level component. No shared API change (S4 not
triggered), no new primitive (S3 not triggered), no new dependency (S6 not
triggered).
```

## 4. Approved implementation plan (+ keyboard table)

```
# Implementation plan — ConfirmDialog

## Files
- `src/components/ConfirmDialog/ConfirmDialog.tsx` — component (compose Modal + Button + tokens)
- `src/components/ConfirmDialog/index.ts` — export
- `src/stories/ConfirmDialog.stories.tsx` — one render per state (idle, confirming, error)
- `src/__tests__/ConfirmDialog.test.tsx` — behaviour tests (see test_plan.md)

## Typed public API
```ts
export interface ConfirmDialogProps {
  open: boolean;
  /** Shown in title + permanence warning (spec R2). */
  collectionName: string;
  /** Cancel or any dismissal — always safe (spec R3). */
  onCancel: () => void;
  /** Async delete. Rejection keeps dialog open in error state (spec R4/R5). */
  onConfirm: () => Promise<void>;
  /** Called after successful confirm, once dialog is closed (spec R6). */
  onDeleted?: () => void;
}
```

## State enumeration (all states get a story + announcement string)
| State | Trigger | Visual | Dismissal |
|---|---|---|---|
| idle | open=true | title, warning, Cancel + Delete | Escape/scrim/Cancel → onCancel |
| confirming (**loading** — the only async state) | Delete activated | role=status "Deleting…", both buttons inert | NONE (spec R4) |
| error | onConfirm rejected | role=alert message, buttons re-enabled | Escape/scrim/Cancel → onCancel; Delete retries |
| closed | resolve / cancel | unmounted; focus returns to trigger | — |

No "empty/partial/offline" states apply — dialog has no data-loading path (spec has no async *open*; deletion is the only async edge).

## Keyboard interaction table
| Context | Key | Expected |
|---|---|---|
| open | — | focus moves to **Cancel** — first focusable in DOM order (least-destructive, APG) |
| any non-busy | Tab / Shift+Tab | cycles Cancel↔Delete only (trap via Modal) |
| idle / error | Escape | onCancel |
| confirming | Escape | nothing (dismissable=false) |
| Cancel focused | Enter/Space | onCancel |
| Delete focused | Enter/Space | onConfirm once; re-entry blocked while busy |
| close | — | focus returns to invoking trigger |

## Approach notes
- Initial focus: Cancel is rendered first in DOM order, so `Modal`'s
  first-focusable default lands on it (least-destructive, APG). Using
  `initialFocusRef` would require `forwardRef` on `Button` — a shared-API
  change (S4), rejected under the compose strategy.
- Busy: internal `busy` state gates `dismissable`, `disabled` on both buttons,
  and guards duplicate invocation.
- Error: internal `error` state renders `role="alert"`; retry = same confirm path.
- All visuals from tokens; `role="status"`/`role="alert"` are ARIA, not new primitives.

## Expected diff size
~350 lines code+tests+stories. Under the 400 budget.

## Post-implementation amendment (approved via E1, 2026-12-27)

During self-review, the busy state switched from `disabled` to `aria-disabled`
on both buttons: real `disabled` left zero focusable controls inside the
dialog, so Tab escaped to the page mid-delete. `aria-disabled` keeps controls
in the focus trap while activation stays guarded in `confirm()`/`dismiss()`.
Everything else in this plan was implemented as written.

## Approval
- [x] Approved by Esdras — 2026-12-27, in session ("good enough for first pass"). Applies to plan.md + test_plan.md.
```

Escalation record (stop conditions that fired + human decisions):

```
# Escalations & human decisions — fe-confirm-dialog.v1

## E1 — stop condition S4 (design-system change) — DECIDED
Raised: during busy, both buttons are `disabled`; Modal's FOCUSABLE selector
matches `:disabled` elements, so the focus trap's wrap `.focus()` call is a
no-op and the browser moves focus outside the dialog (focus escape).
Approved: **Esdras, 2026-12-27 — option A**: fix `Modal.tsx` selector to
exclude `:disabled` + regression test in `design-system.test.tsx`.
Note recorded at decision time: the selector fix alone cannot fully contain
focus while zero controls are enabled (a keydown on document.body never
reaches the panel handler; real browsers unfocus a disabled element). The
component therefore also switches `disabled` → `aria-disabled` so controls
remain focusable-but-inert and the trap retains them.
## E2 — F4 from a11y critic — DECIDED
Question: is `role="status"` text sufficient feedback that Escape is inert
during busy?
Approved: **Esdras, 2026-12-27 — option A**: accept as-is; status text is the
in-flight signal, the window is short, an Escape hint adds noise.
```

## 5. Accessibility critic loop

Separate reviewer role: claude-haiku-4-5-20251001, cold context — received
the contract, the a11y pattern reference, component + Modal source, rendered
markup for idle/confirming/error, and the keyboard contract. No
implementation conversation. Inputs: `eval/critic_input.md`,
`eval/critic_input_pass2.md`; rendered states in `eval/rendered/*.html`.

### 5a. Findings list (pass 1, verbatim)

```json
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
```

### 5b. Resolutions (verbatim)

```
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
```

### 5c. Re-evaluation verdicts (pass 2, verbatim)

```json
{
  "verdicts": [
    {
      "id": "F1",
      "verdict": "resolved",
      "note": "Cancel button pinned first in DOM order (line 73–76 button container); invariant enforced by AC6 test asserting focus lands on Cancel by accessible name. autoFocus regression documented and reverted. Design-system change (initialFocusRef) recorded as recommendation, not blocker."
    },
    {
      "id": "F2",
      "verdict": "resolved",
      "note": "role='alert' present on error div (line 55–62); APG-compliant announcement-on-insertion mechanism confirmed in rendered error.html. Actual screen reader audio beyond scope of source review."
    },
    {
      "id": "F3",
      "verdict": "resolved",
      "note": "Design decision documented in code comment (line 60–62): role='status' announces 'Deleting…' via polite live region; aria-describedby intentionally omits busy state to avoid re-announcement duplication. Contract clear."
    },
    {
      "id": "F4",
      "verdict": "acknowledged",
      "note": "Escape-inert-during-busy (dismissable={!busy}, line 56) confirmed; role='status' text 'Deleting collection…' provides in-flight signal. Escape hint ('Press Escape to close') not in spec scope R4; recorded as open question for human reviewer."
    },
    {
      "id": "F5",
      "verdict": "acknowledged",
      "note": "Browser default focus ring present (no style suppression in rendered markup); styled :focus-visible not found in Button component. Design-system change S4 recorded as PR recommendation; not a blocker for ConfirmDialog."
    },
    {
      "id": "F6",
      "verdict": "resolved",
      "note": "Disabled-control contrast ~3.5:1 exempt under WCAG 1.4.3 inactive components. No change required or made."
    },
    {
      "id": "F7",
      "verdict": "resolved",
      "note": "All colour, space, font values sourced from tokens (line 2 imports). Repetition is polish opportunity; contract-compliant. No code change required."
    },
    {
      "id": "F8",
      "verdict": "resolved",
      "note": "Alert border is decorative non-text; WCAG non-text contrast rule does not apply to meaningful indicators only. Acceptable as-is."
    },
    {
      "id": "F9",
      "verdict": "resolved",
      "note": "Caller contract documented in onDeleted JSDoc (line 15–18): 'trigger must stay in DOM until dialog fully closes; if deleted row unmounts, caller must move focus deliberately (e.g. to list heading).' Real issue mitigated by explicit documentation. Modal-level fallback (design-system S4) recorded as PR recommendation."
    },
    {
      "id": "F10",
      "verdict": "resolved",
      "note": "useEffect (line 24–28) resets busy/failed on open→true transition; placement documented (line 20–23) to avoid regression of focus restore. Edge case fixed: dialog closed mid-flight will not reopen stuck."
    }
  ],
  "new_findings": [],
  "escalate_to_human": [
    "F4: Escape-inert feedback. Code resolves the technical contract (dismissable={!busy}), but no user-facing affordance (tooltip, aria-label, or status update) indicates Escape is inert during busy state. Human judgment: is role='status' text sufficient, or should Escape feedback be added?"
  ]
}
```

Pass-2 outcome: all 10 findings resolved or acknowledged; zero new findings;
one escalation to human (F4, decided in E2 above).

### 5d. Automated scan output — literal axe-core results

Standalone scan per state (`eval/axe_scan.tsx`, run instructions in header).
Literal output `eval/axe_scan.json`, verbatim:

```json
{
  "idle": {
    "violations": [],
    "pass_rule_ids": [
      "aria-allowed-attr",
      "aria-allowed-role",
      "aria-conditional-attr",
      "aria-deprecated-role",
      "aria-dialog-name",
      "aria-hidden-body",
      "aria-prohibited-attr",
      "aria-required-attr",
      "aria-roles",
      "aria-valid-attr-value",
      "aria-valid-attr",
      "avoid-inline-spacing",
      "button-name",
      "duplicate-id-aria",
      "empty-heading",
      "heading-order",
      "nested-interactive",
      "region"
    ],
    "incomplete_rule_ids": [
      "color-contrast"
    ]
  },
  "confirming": {
    "violations": [],
    "pass_rule_ids": [
      "aria-allowed-attr",
      "aria-allowed-role",
      "aria-conditional-attr",
      "aria-deprecated-role",
      "aria-dialog-name",
      "aria-hidden-body",
      "aria-prohibited-attr",
      "aria-required-attr",
      "aria-roles",
      "aria-valid-attr-value",
      "aria-valid-attr",
      "avoid-inline-spacing",
      "button-name",
      "duplicate-id-aria",
      "empty-heading",
      "heading-order",
      "nested-interactive",
      "region"
    ],
    "incomplete_rule_ids": [
      "color-contrast"
    ]
  },
  "error": {
    "violations": [],
    "pass_rule_ids": [
      "aria-allowed-attr",
      "aria-allowed-role",
      "aria-conditional-attr",
      "aria-deprecated-role",
      "aria-dialog-name",
      "aria-hidden-body",
      "aria-prohibited-attr",
      "aria-required-attr",
      "aria-roles",
      "aria-valid-attr-value",
      "aria-valid-attr",
      "avoid-inline-spacing",
      "button-name",
      "duplicate-id-aria",
      "empty-heading",
      "heading-order",
      "nested-interactive",
      "region"
    ],
    "incomplete_rule_ids": [
      "color-contrast"
    ]
  }
}
```

Reading: zero violations in all three states, with the 18 rules axe actually
evaluated named per state (`aria-dialog-name`, `button-name`,
`nested-interactive`, …). `color-contrast` reports `incomplete` because jsdom
lacks the canvas API — the one rule axe cannot fully run here; contrast was
instead assessed by the critic from rendered values (F6 exempt under WCAG
1.4.3 inactive components; F8 computed ~6.8:1 on the alert text). The same
zero-violation scans also run inside the vitest suite
(`eval/test_transcript.txt`).

### 5e. Expected screen-reader announcement strings (≥3 states, from the critic)

```json
{
  "idle": "dialog, Delete \"Paris photos\"?, This will permanently delete this collection and remove its photo assignments. This action can't be undone. Cancel, Delete collection. [focus is on Cancel button]",
  "confirming": "Deleting collection… [status announced passively; buttons disabled; Escape inert; no focus movement]",
  "error": "The collection couldn't be deleted. Check your connection and try again. [alert announced immediately on appearance; focus remains or returns to Delete button for retry; buttons enabled; Escape closes]"
}
```

## 6. Test plan + implemented tests

```
# Test plan — ConfirmDialog

Approved with plan.md — Esdras, 2026-12-27.

Layer: component interaction tests only (vitest + testing-library + jsdom).
No e2e — nothing here needs a real browser or network; `onConfirm` is an
injected promise, so transport is mockable at the prop boundary by design.

## Criterion → test mapping
| Spec AC | Test case | Layer |
|---|---|---|
| AC1 | shows collection name + permanence text; dialog named by title | interaction |
| AC2 | Cancel activates onCancel; nothing else called | interaction |
| AC3 | double-activate Delete → onConfirm called exactly once | interaction |
| AC4 | during busy: Escape, scrim click, both buttons all inert | interaction |
| AC5 | rejected confirm → role=alert visible; retry re-calls onConfirm; Cancel still works | interaction |
| AC6 | focus starts on Cancel; Tab cycles inside dialog; focus returns to trigger after close | interaction |
| AC7 | dialog has accessible name (title) + description (warning); error is role=alert | interaction |
| DoD | axe: zero violations in idle, confirming, error states | automated scan |

## State × action matrix
| State × Action | Covered? |
|---|---|
| idle × Escape | ✔ |
| idle × scrim click | ✔ |
| idle × activate Delete | ✔ |
| idle × Tab cycle | ✔ |
| confirming × Escape | ✔ (assert no close) |
| confirming × scrim click | ✔ (assert no close) |
| confirming × activate Delete again | ✔ (assert single call) |
| confirming × Tab | ✔ — covered (R3): controls use `aria-disabled`, so the trap retains them and Tab cycles inside |
| error × retry | ✔ |
| error × Escape/Cancel | ✔ |
| closed × any | n/a — unmounted |

## Mutation candidates (run post-implementation)
- M1: button order swapped so initial focus lands on Delete
- M2: error container `role="alert"` → plain `div`
- M3: `dismissable={false}` dropped during busy → Escape closes mid-delete
- M4: `aria-describedby` link to warning removed

## Flakiness rules
No fixed sleeps — `findBy*`/`waitFor` only. Deterministic promises via
deferred helpers. Independent tests, any order.
```

Covered file: `src/__tests__/ConfirmDialog.test.tsx` (10 tests) +
`src/__tests__/design-system.test.tsx` (Modal trap regression for E1). All
queries by role + accessible name; deferred promises, no fixed sleeps.

Test-run transcript (verbatim tail):

```
stderr | src/__tests__/ConfirmDialog.test.tsx > DoD: axe reports zero violations in idle, confirming, and error states
Error: Not implemented: HTMLCanvasElement.prototype.getContext (without installing the canvas npm package)
    at module.exports (/Users/esdras/Desktop/Projects/agentWorkflow/node_modules/jsdom/lib/jsdom/browser/not-implemented.js:9:17)
    at HTMLCanvasElementImpl.getContext (/Users/esdras/Desktop/Projects/agentWorkflow/node_modules/jsdom/lib/jsdom/living/nodes/HTMLCanvasElement-impl.js:42:5)
    at HTMLCanvasElement.getContext (/Users/esdras/Desktop/Projects/agentWorkflow/node_modules/jsdom/lib/jsdom/living/generated/HTMLCanvasElement.js:131:58)
    at /Users/esdras/Desktop/Projects/agentWorkflow/node_modules/axe-core/axe.js:21334:49
    at Object.get (/Users/esdras/Desktop/Projects/agentWorkflow/node_modules/axe-core/axe.js:15329:23)
    at _isIconLigature (/Users/esdras/Desktop/Projects/agentWorkflow/node_modules/axe-core/axe.js:21333:41)
    at /Users/esdras/Desktop/Projects/agentWorkflow/node_modules/axe-core/axe.js:33295:54
    at Array.some (<anonymous>)
    at hasRealTextChildren (/Users/esdras/Desktop/Projects/agentWorkflow/node_modules/axe-core/axe.js:33294:35)
    at Rule.colorContrastMatches [as matches] (/Users/esdras/Desktop/Projects/agentWorkflow/node_modules/axe-core/axe.js:33256:12) [90mundefined[39m

 ✓ src/__tests__/ConfirmDialog.test.tsx (10 tests) 370ms

 Test Files  2 passed (2)
      Tests  12 passed (12)
   Start at  23:07:08
   Duration  965ms (transform 49ms, setup 77ms, collect 236ms, tests 432ms, environment 499ms, prepare 66ms)


> agentworkflow@0.1.0 typecheck
> tsc --noEmit
```

## 7. Mutation report (deliberate breakage)

```
# Mutation report — ConfirmDialog

Method: each mutation applied to the component source in place, the full
ConfirmDialog test file re-run, then the file restored from a pristine copy.

| Mutation | Change | Result | Tests that failed |
|---|---|---|---|
| M1 | Button order swapped — initial focus lands on Delete (destructive) | CAUGHT | AC6: focus starts on Cancel, Tab cycles inside the dialog, focus returns to trigger 14ms |
| M2 | Error container role="alert" removed — failure not announced | CAUGHT | AC5: a failed delete announces an alert and allows retry or cancel 1026ms; DoD: axe reports zero violations in idle, confirming, and error states 1089ms |
| M3 | dismissable lock dropped — Escape/scrim can close mid-delete | SURVIVED | — (8 passed) |
| M4 | aria-describedby link removed — permanence warning not announced as description | CAUGHT | AC1: dialog is named by its title and described by the permanence warning 50ms |
| M5 | disabled={busy} removed from Delete — double-activation possible | CAUGHT | AC4: while confirming, Escape, scrim, and both controls are inert 25ms |
| M6 | busy guard removed from dismiss() — Escape closes during flight via the second layer | SURVIVED | — (8 passed) |
| M7 | BOTH layers removed — dismissable lock dropped AND busy guard removed: Escape closes mid-delete | CAUGHT | AC4: while confirming, Escape, scrim, and both controls are inert 29ms |

## Reading
A "CAUGHT" row means the suite fails when the code breaks — the test detects
the defect class. "SURVIVED" would mean the mutation passed silently.

M3 and M6 SURVIVED — diagnosis: spec R4 is protected by two independent
layers. (a) Modal's dismissable={!busy} gate means Escape and scrim never
reach onClose while busy. (b) The busy guard inside dismiss() means an
onClose that does arrive is ignored. Removing EITHER layer alone leaves the
user-visible contract intact, so the behaviour-oriented suite passes both —
correctly, since the spec is still honoured. M7 removes BOTH layers and is
CAUGHT by AC4: the suite does detect the defect the moment it becomes
user-reachable. The surviving single-layer mutations are honest redundancy,
not weak tests.
```

Script: `eval/run_mutations.mjs` (run instructions in file header).

## 8. Pull request description

See the open PR on this repository — the structured template is the PR body.
(State links: `src/stories/ConfirmDialog.stories.tsx` exports Idle,
Confirming, Failure, Playground.)

## 9. Fresh-context self-review

Reviewer: claude-haiku-4-5-20251001, given only `git diff main...HEAD` + the
contract + the written checklist — no implementation conversation.
Verdict: request-changes → 10 findings, all dispositioned.

### 9a. The written checklist (verbatim, from eval/selfreview_input.md)

```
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
```

### 9b. Findings (verbatim JSON)

```json
{
  "findings": [
    {
      "id": "R1",
      "check": "10",
      "severity": "blocker",
      "file": "src/__tests__/ConfirmDialog.test.tsx, line 142",
      "issue": "Test 'DoD: axe reports zero violations' calls `await axe.run(container)` but axe-core requires explicit `rules` config or returns stale cached violations from prior runs. No axe config passed; second `axe.run()` at line 161 will not re-scan the same container reliably.",
      "recommendation": "Call `await axe.reset()` before each `axe.run()`, or pass `{ rules: { 'color-contrast': { enabled: true } } }` explicitly to isolate scans per state. Verify with `npm test -- ConfirmDialog.test.tsx` that the axe test does not regress on button disabled contrast (known issue from critic F6)."
    },
    {
      "id": "R2",
      "check": "8",
      "severity": "minor",
      "file": "src/stories/ConfirmDialog.stories.tsx, line 42",
      "issue": "Story 'Confirming' auto-clicks Delete on mount via `useAutoConfirm()`. The story is correct for visual inspection but does not export a named story; Storybook will show it as 'Confirming()' (function name). Line 42 comment 'AC4 — confirming' correctly labels the intent.",
      "recommendation": "Minor: acceptable. If Storybook is used, the story is discoverable by function name. No code change required."
    },
    {
      "id": "R3",
      "check": "10",
      "severity": "blocker",
      "file": "workflow/contract.md, workflow/plan.md, workflow/test_plan.md",
      "issue": "Contract requires 'every keyboard-table row covered by a test', citing 'Keyboard interaction table' in plan.md. Test plan matrix (workflow/test_plan.md, line 24) shows 'confirming × Tab' marked as '✗ — omitted: trap logic already covered in idle'. This violates the DoD requirement that every keyboard-table row is tested.",
      "recommendation": "Either (a) add a test for Tab during confirming state to close the gap, or (b) update the DoD definition to exclude redundant states explicitly and document the rationale. Currently the contract is not satisfied as written."
    },
    {
      "id": "R4",
      "check": "1",
      "severity": "minor",
      "file": "eval/render_states.tsx, eval/run_mutations.mjs",
      "issue": "Files eval/render_states.tsx and eval/run_mutations.mjs are executables for generating evidence, not source code. They are listed in the 'write' allowlist (workflow/**). However, they are not documentation — they are runnable scripts that require Node.js and local test harness. The diff includes them as-is without a README or invocation instructions.",
      "recommendation": "Minor: add a brief comment at the top of eval/render_states.tsx and eval/run_mutations.mjs indicating how to run them (e.g., `node eval/render_states.tsx`), or document in a new eval/README.md. Current diff is functional but lacks discoverability."
    },
    {
      "id": "R5",
      "check": "5",
      "severity": "minor",
      "file": "src/components/ConfirmDialog/ConfirmDialog.tsx, line 1",
      "issue": "Export `ConfirmDialog` is missing a JSDoc block. The interface `ConfirmDialogProps` has inline docs per field (lines 5–17), but the exported function itself has no summary comment. Contrast: `index.ts` exports it with no re-doc.",
      "recommendation": "Minor: add a one-line JSDoc above the function: `/** Accessible confirmation dialog for destructive actions (e.g. delete collection). */`. Improves IDE hover and generated docs."
    },
    {
      "id": "R6",
      "check": "2",
      "severity": "minor",
      "file": "eval/critic_input_pass2.md, line 19",
      "issue": "File eval/critic_input_pass2.md is evidence/working documentation, not code or tests. It is listed under allowlist 'eval/**', so writes are permitted. However, it references 'eval/critic_raw.txt' and other intermediate files that are also in the diff. These are machine-generated transcripts and do not require human review; they can be regenerated from the source. Diff is bloated with intermediate artifacts.",
      "recommendation": "Minor: acceptable for evidence. If this workflow repeats, consider .gitignoring eval/critic_raw*.txt and eval/critic_input*.md, keeping only the final summaries (eval/critic_findings.json, eval/critic_verdicts.json, eval/mutation_report.md). Current diff is within budget (excludes workflow/, eval/, agent-workflow-evidence.md from code count)."
    },
    {
      "id": "R7",
      "check": "10",
      "severity": "blocker",
      "file": "src/__tests__/ConfirmDialog.test.tsx, line 165",
      "issue": "DoD requires 'axe-core: zero violations in idle, busy, and error states'. Test runs axe at line 155 (idle), line 162 (confirming), and line 169 (error). However, line 169 runs axe AFTER `rejected.reject(new Error(\"network\"))` without awaiting state settlement. The error state is detected by `await screen.findByRole(\"alert\")` at line 168, but axe.run() at line 169 may execute before the DOM fully reflects the error (race condition in jsdom).",
      "recommendation": "Add `await waitFor(() => expect(screen.getByRole(\"alert\")).toBeInTheDocument())` before line 169 to ensure the alert is fully rendered. Or merge the `screen.findByRole(\"alert\")` with an explicit flush: `await screen.findByRole(\"alert\"); expect((await axe.run(container)).violations).toEqual([])` on the same lines."
    },
    {
      "id": "R8",
      "check": "10",
      "severity": "minor",
      "file": "src/__tests__/ConfirmDialog.test.tsx, line 174–176",
      "issue": "Test 'DoD: axe reports...' re-opens the dialog at line 173 to test error state. However, it does NOT test the idle state *after recovery* (i.e., idle state after an error has been seen and dismissed). Critic finding F10 notes that a dialog closed mid-flight should not reopen stuck in error/busy state. The test resets state on open (line 24–28 in component), but no test explicitly verifies this recovery path (open→error→close→open→idle).",
      "recommendation": "Minor: add a test case or extend DoD test to verify that opening the dialog after an error closes it and re-opening shows idle state. Current coverage is sufficient for AC5 (error visible) but not for F10 (error cleared on reopen)."
    },
    {
      "id": "R9",
      "check": "7",
      "severity": "minor",
      "file": "src/components/ConfirmDialog/ConfirmDialog.tsx, line 1–2",
      "issue": "Import statement imports both `Modal` and `Button` from '../../design-system'. The import is a barrel export (index re-export). No issue if design-system/index.ts exports both. However, the diff does not show design-system/index.ts, so the import path cannot be verified against the contract grounding inputs.",
      "recommendation": "Minor: acceptable. Assume design-system/index.ts exports Modal and Button as stated in contract. If import fails at typecheck, the CI will catch it."
    },
    {
      "id": "R10",
      "check": "10",
      "severity": "blocker",
      "file": "src/__tests__/ConfirmDialog.test.tsx, line 95",
      "issue": "Test 'AC4: while confirming' at line 76–96 fires a scrim click with `fireEvent.mouseDown(scrim)` (line 92). However, Modal.tsx line 54–57 listens for `onMouseDown` on the scrim div AND checks `e.target === e.currentTarget`. The test passes `scrim` = `screen.getByRole('dialog').parentElement`, which is correct. BUT: the test never confirms that the second fire-event does NOT close (line 95 asserts `onCancel` not called, not that the dialog is still open). Line 96 asserts dialog is in document, which is correct. Acceptable, but the test order is confusing: should assert dialog presence BEFORE checking onCancel call count.",
      "recommendation": "Reorder assertions at lines 95–96 for clarity: check dialog is in document first (line 95), then verify onCancel not called (line 96). Current test is correct but reads backwards."
    }
  ],
  "clean_checks": [
    1,
    3,
    4,
    6,
    9
  ],
  "overall": "request-changes"
}
```

### 9c. Resolutions (verbatim)

```
# Fresh-context self-review — resolutions

Reviewer: claude-haiku-4-5-20251001, cold review of `git diff main...HEAD`
against workflow/contract.md + checklist. Input: eval/selfreview_input.md;
raw: eval/selfreview_raw.txt; parsed: eval/selfreview_findings.json.
Verdict: request-changes (10 findings). Dispositions below.

| ID | Sev | Disposition | Detail |
|----|-----|------------|--------|
| R1 | blocker | not-a-defect | `axe.run(container)` re-analyses the DOM on every call; no caching between calls exists. Each call runs on settled state (awaited `findByRole`/`toBeInTheDocument` precede it). |
| R2 | minor | acknowledged | Story exports are named functions — discoverable as-is; no change needed. |
| R3 | blocker | **resolved — exposed a real defect** | The "confirming × Tab" gap hid a focus escape: `disabled` buttons + `FOCUSABLE` selector matching `:disabled` → trap `.focus()` no-ops → focus leaves the dialog. Escalated as stop condition S4 (E1, approved by Esdras): Modal selector fixed to exclude `:disabled` + ConfirmDialog switched to `aria-disabled` so controls stay trap-reachable. New test "AC4/R3: Tab during confirming stays inside" + design-system regression test. |
| R4 | minor | resolved | Run instructions added atop `eval/render_states.tsx` and `eval/run_mutations.mjs`. |
| R5 | minor | resolved | JSDoc block added to `ConfirmDialog` export. |
| R6 | minor | acknowledged | Intermediate transcripts kept deliberately — this submission's deliverable IS the evidence trail. |
| R7 | blocker | not-a-defect | `await screen.findByRole("alert")` at line ~168 settles the DOM before `axe.run`; no race exists. |
| R8 | minor | resolved | New test "R8/F10: after an error and close, reopening shows a clean idle state" covers the recovery path. |
| R9 | minor | acknowledged | Barrel import verified by `tsc --noEmit` (clean). |
| R10 | blocker | resolved | Assertions reordered: dialog-presence checked before `onCancel` count. |

Also fixed during this pass (found while verifying): stories `useAutoConfirm`
clicked `buttons[1]` = Cancel instead of `buttons[2]` = Delete — Confirming
and Failure stories would have rendered a closed dialog.
```

## 10. Run metadata & budgets

| Field | Value |
|---|---|
| Implementer model | Devin / SWE-2 High (this session) |
| Critic + self-review model | claude-haiku-4-5-20251001 — 3 calls, ≈25k input + ≈4k output tokens ≈ **$0.05** (corrected from an earlier under-estimate) |
| Contract version | fe-confirm-dialog.v1 |
| Retry budget | **Contract v1 did not state one — honest gap.** Actual consumption: 3 implementer test iterations on self-inflicted defects (harness prop override, autoFocus focus-restore regression, malformed JSX comment), 1 critic fix cycle, 1 self-review fix cycle. A v2 contract should set the explicit 2–3 attempts/stage cap. |
| Diff size | 466 code lines vs 400 budget — over by 66; cause: post-review additions (R3 + R8 tests, E1 regression test) the reviewers themselves demanded; flagged, not split |
| Stop conditions triggered | S4 (design-system change) — escalated, resolved via E1 (human approved option A) |
| Plan approval | Esdras, in session — before any implementation code |
| Escalations | E1 (S4) → option A; E2 (F4) → option A |
| Human minutes | ~10 (plan skim/approve + two escalation replies) |
| Verification | `npm test` 12/12 green, `tsc --noEmit` clean, axe 0 violations ×3 states |
| Left human-judged | F9 post-delete focus ownership (documented contract on `onDeleted`); E2 decision (status text suffices) |

## 11. Retrospective (1 page)

**Weakest step: implementation — specifically my own first-attempt defects.**
The stages designed to catch agent error worked; the code I generated inside
them was the biggest source of rework. Three self-inflicted defects shipped
into the loop: a test harness prop that silently overrode the close path
(caught by a failing test), an `autoFocus` "fix" for finding F1 that regressed
focus-restore by firing before Modal's restore-target snapshot (caught by the
AC6 test within minutes), and a broken JSX comment (caught by tsc). The
fresh-context self-review then exposed a real latent defect — the
busy-state focus escape — that I had not found because my own test plan had
justified omitting exactly that matrix cell.

**Single change I'd make first: treat "justified omissions" in the test
matrix as suspect by default.** The one cell I marked "low value"
(confirming × Tab) hid the run's only real accessibility defect; the
self-reviewer's blocker forced it and the defect surfaced immediately. Next
contract version: an omitted matrix cell requires either a covering test or
a named risk acceptance from the human gate — not the implementer's own
judgment.

**How I'd verify the change improved outcomes:** run the same workflow on the
next component and measure (a) omissions flagged to the human vs silently
accepted, and (b) whether any defect class the matrix covered escapes the
suite anyway (mutation survival on genuinely-new defect shapes, not
redundant layers like M3/M6). If human-flagged omissions find ≥1 defect the
old rule would have missed, the change earns its friction.

---

## Component source (verbatim, as merged)

```tsx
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
```
