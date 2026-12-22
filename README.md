# agentWorkflow — ConfirmDialog delivered through a documented agent workflow

One bounded frontend ticket (an accessible confirmation dialog for an
irreversible delete action) delivered end-to-end through a multi-step agent
workflow: contract → grounding → plan → implement → accessibility critic
loop → behaviour tests + mutation proof → fresh-context self-review → PR.

## Start here

**`agent-workflow-evidence.md`** — the complete evidence bundle: workflow
contract, context brief, reuse decision table, approved plan, critic findings
and resolutions, axe scan output, announcement strings, test plan + results,
mutation report, self-review outcomes, run metadata, retrospective.

## Repo map

| Path | Contents |
|---|---|
| `agent-workflow-evidence.md` | Evidence bundle — every artifact inlined verbatim |
| `workflow/` | contract, context brief, reuse table, approved plan, test plan, escalations |
| `src/components/ConfirmDialog/` | the delivered component |
| `src/__tests__/ConfirmDialog.test.tsx` | 10 behaviour tests (role/accessible-name queries) |
| `src/stories/ConfirmDialog.stories.tsx` | Idle / Confirming / Failure / Playground states |
| `src/design-system/` | seeded baseline: tokens, Modal, Button |
| `eval/` | critic inputs/findings/verdicts, axe scan JSON, mutation script + report, self-review, rendered states, test transcript |

Verification: `npm test` (12/12 green), `npm run typecheck` (clean),
axe-core 0 violations in idle/confirming/error.
