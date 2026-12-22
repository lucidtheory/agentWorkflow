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
