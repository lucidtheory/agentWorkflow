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
