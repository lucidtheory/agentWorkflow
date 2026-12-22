# House accessibility pattern: modal confirmation dialog

In-house reference, distilled from the W3C ARIA Authoring Practices Guide
(APG) modal dialog pattern:
https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

## Required semantics

- Container: `role="dialog"` (or `alertdialog` when the dialog alerts to a
  serious consequence — permitted for destructive confirmations) with
  `aria-modal="true"`.
- Name: `aria-labelledby` pointing at the visible title.
- Description: `aria-describedby` pointing at the visible body text so the
  permanence warning is announced with the dialog.
- Error feedback while the dialog is open: `role="alert"` so the failure is
  announced without moving focus.

## Required keyboard contract

| Key | Expected behaviour |
|---|---|
| Tab / Shift+Tab | Cycles focus through the dialog's controls only (trapped) |
| Escape | Closes the dialog (unless dismissal is disabled, e.g. async in flight) |
| Enter / Space | Activates the focused control |

## Focus rules

- On open: move focus into the dialog. For destructive confirmations, APG
  guidance is to focus the *least destructive* control — Cancel, not Delete.
- While open: focus must not leave the dialog for keyboard users.
- On close: return focus to the element that opened the dialog.

## Announcements a reviewer should expect

- Open: dialog role + title + body text announced.
- Error: alert content announced immediately on appearance.
- Close: focus back on the invoking control; its name announced.
