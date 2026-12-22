# Mutation report — ConfirmDialog

Method: each mutation applied to the component source in place, the full
ConfirmDialog test file re-run, then the file restored from a pristine copy.

| Mutation | Change | Result | Tests that failed |
|---|---|---|---|
| M1 | Button order swapped — initial focus lands on Delete (destructive) | CAUGHT | AC6: focus starts on Cancel, Tab cycles inside the dialog, focus returns to trigger 14ms |
| M2 | Error container role="alert" removed — failure not announced | CAUGHT | AC5: a failed delete announces an alert and allows retry or cancel 1026ms; DoD: axe reports zero violations in idle, confirming, and error states 1089ms |
| M3 | dismissable lock dropped — Escape/scrim can close mid-delete | SURVIVED | — (8 passed) |
| M4 | aria-describedby link removed — permanence warning not announced as description | CAUGHT | AC1: dialog is named by its title and described by the permanence warning 50ms |
| M5 | disabled={busy} removed from Delete — double-activation possible | CAUGHT | AC4: while confirming, Escape, scrim, and both controls are inert 25ms |
| M6 | busy guard removed from dismiss() — Escape closes during flight via the second layer | SURVIVED | — (8 passed) |
| M7 | BOTH layers removed — dismissable lock dropped AND busy guard removed: Escape closes mid-delete | CAUGHT | AC4: while confirming, Escape, scrim, and both controls are inert 29ms |

## Reading
A "CAUGHT" row means the suite fails when the code breaks — the test detects
the defect class. "SURVIVED" would mean the mutation passed silently.

M3 and M6 SURVIVED — diagnosis: spec R4 is protected by two independent
layers. (a) Modal's dismissable={!busy} gate means Escape and scrim never
reach onClose while busy. (b) The busy guard inside dismiss() means an
onClose that does arrive is ignored. Removing EITHER layer alone leaves the
user-visible contract intact, so the behaviour-oriented suite passes both —
correctly, since the spec is still honoured. M7 removes BOTH layers and is
CAUGHT by AC4: the suite does detect the defect the moment it becomes
user-reachable. The surviving single-layer mutations are honest redundancy,
not weak tests.
