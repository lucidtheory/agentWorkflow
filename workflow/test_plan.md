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
| confirming × Tab | ✗ — omitted: trap logic already covered in idle; buttons are disabled so Tab has one live target — low value, noted in review |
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
