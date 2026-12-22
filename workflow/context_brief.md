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
