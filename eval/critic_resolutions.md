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
