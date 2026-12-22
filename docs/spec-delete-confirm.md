# Spec: Delete Collection — Irreversible Action Confirmation

Product spec excerpt, v1.2 (product owner: Esdras). Applies to the photo-collection
delete flow.

## Requirement statements

- R1. Deleting a collection permanently removes the collection and its photo
  assignments. The action CANNOT be undone.
- R2. Before the action runs, the user must see a confirmation dialog naming the
  collection and stating that the action is permanent.
- R3. The dialog offers "Cancel" and a destructive confirm labelled "Delete
  collection". Cancel is always safe and leaves data unchanged.
- R4. The confirm action is asynchronous (a network delete). While it is in
  flight the dialog shows progress and MUST NOT be dismissible — no Escape, no
  scrim click, no control interaction.
- R5. If the delete fails, the dialog stays open, explains the failure, and lets
  the user retry or cancel.
- R6. On success the dialog closes and the host page removes the collection
  row.

## Explicitly out of scope

- The collection list page, routing, and the actual network call.
- "Undo" support. There is no undo for this action by product decision.

## Acceptance criteria

- AC1. Opening the dialog shows the collection name and permanence warning.
- AC2. Activating Cancel closes the dialog with no side effects.
- AC3. Activating Delete calls the delete operation exactly once per activation.
- AC4. During the delete, dismissal is impossible and both buttons are disabled.
- AC5. A failed delete surfaces an announced error and leaves Cancel available.
- AC6. Keyboard-only users can complete or safely abandon the entire flow.
- AC7. Screen reader users hear the dialog purpose and the failure when it occurs.
