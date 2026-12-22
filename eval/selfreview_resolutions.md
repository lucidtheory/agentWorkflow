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
