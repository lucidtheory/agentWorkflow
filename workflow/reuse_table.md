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
