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
