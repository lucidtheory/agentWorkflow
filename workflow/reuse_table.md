# Reuse decision table — ConfirmDialog

| # | Requirement (source) | Candidate existing component | Verdict | Adaptation needed |
|---|---|---|---|---|
| 1 | Modal container, aria-modal, focus trap, Escape, focus restore (a11y pattern) | `Modal` | Full | Pass `dismissable={false}` while confirming |
| 2 | Cancel control (R3) | `Button variant="secondary"` | Full | None |
| 3 | Destructive confirm control (R3) | `Button variant="danger"` | Full | Label "Delete collection" per spec |
| 4 | Named dialog + permanence warning (R2) | `Modal` `labelledBy`/`describedBy` | Full | Component supplies title/body ids + text with collection name |
| 5 | Progress indicator during delete (R4) | None — no spinner/status component exists | None | Compose inline: `role="status"` text node from tokens (no new primitive, no new dep) |
| 6 | Failure message announced (R5) | None | None | Compose inline: `role="alert"` region styled by `color.dangerSurface/dangerBorder` tokens |
| 7 | Retry after failure (R5) | `Button variant="danger"` (same confirm) | Partial | Component-level state resets to idle and re-invokes `onConfirm` |
| 8 | Initial focus on least-destructive control (a11y pattern) | `Modal` `initialFocusRef` | Full | Ref on the Cancel `Button` |

**Strategy: COMPOSE.** Every need is met by composing `Modal` + `Button` +
tokens inside a product-level component. No shared API change (S4 not
triggered), no new primitive (S3 not triggered), no new dependency (S6 not
triggered).
