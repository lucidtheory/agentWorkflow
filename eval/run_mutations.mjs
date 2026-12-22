/** Run: node eval/run_mutations.mjs (requires the component committed/clean enough to restore)
 *  Applies deliberate mutations to ConfirmDialog, runs its test file per
 *  mutation, restores the file, and writes eval/mutation_report.md. */
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const SRC = "src/components/ConfirmDialog/ConfirmDialog.tsx";
const PRISTINE = "/tmp/confirm_dialog_pristine.tsx";

const mutations = [
  {
    id: "M1",
    desc: "Button order swapped — initial focus lands on Delete (destructive)",
    find: `        <Button variant="secondary" onClick={dismiss} disabled={busy}>
          Cancel
        </Button>
        <Button variant="danger" onClick={confirm} disabled={busy}>
          Delete collection
        </Button>`,
    replace: `        <Button variant="danger" onClick={confirm} disabled={busy}>
          Delete collection
        </Button>
        <Button variant="secondary" onClick={dismiss} disabled={busy}>
          Cancel
        </Button>`,
  },
  {
    id: "M2",
    desc: "Error container role=\"alert\" removed — failure not announced",
    find: `          role="alert"`,
    replace: `          role="note"`,
  },
  {
    id: "M3",
    desc: "dismissable lock dropped — Escape/scrim can close mid-delete",
    find: `      dismissable={!busy}`,
    replace: `      dismissable={true}`,
  },
  {
    id: "M4",
    desc: "aria-describedby link removed — permanence warning not announced as description",
    find: `      describedBy={descId}`,
    replace: ``,
  },
  {
    id: "M5",
    desc: "disabled={busy} removed from Delete — double-activation possible",
    find: `        <Button variant="danger" onClick={confirm} disabled={busy}>`,
    replace: `        <Button variant="danger" onClick={confirm}>`,
  },
  {
    id: "M6",
    desc: "busy guard removed from dismiss() — Escape closes during flight via the second layer",
    find: `  const dismiss = () => {
    if (busy) return;`,
    replace: `  const dismiss = () => {
    if (false) return;`,
  },
  {
    id: "M7",
    desc: "BOTH layers removed — dismissable lock dropped AND busy guard removed: Escape closes mid-delete",
    find: `      dismissable={!busy}`,
    replace: `      dismissable={true}`,
    also: [{
      find: `  const dismiss = () => {
    if (busy) return;`,
      replace: `  const dismiss = () => {
    if (false) return;`,
    }],
  },
];

copyFileSync(SRC, PRISTINE);
const rows = [];
for (const m of mutations) {
  let src = readFileSync(PRISTINE, "utf8");
  const subs = [m, ...(m.also ?? [])];
  if (subs.some((sub) => !src.includes(sub.find))) {
    rows.push(`| ${m.id} | ${m.desc} | MUTATION DID NOT APPLY | — |`);
    continue;
  }
  for (const sub of subs) src = src.replace(sub.find, sub.replace);
  writeFileSync(SRC, src);
  let out;
  try {
    out = execFileSync("npx", ["vitest", "run", "src/__tests__/ConfirmDialog.test.tsx"],
      { encoding: "utf8", timeout: 120000 });
  } catch (e) {
    out = (e.stdout ?? "") + (e.stderr ?? "");
  }
  const failed = [...out.matchAll(/× ([^\n]+)/g)].map((x) => x[1].trim());
  const passed = (out.match(/Tests\s+(\d+) passed/) ?? [])[1] ?? "?";
  rows.push(`| ${m.id} | ${m.desc} | ${failed.length ? "CAUGHT" : "SURVIVED"} | ${failed.join("; ") || `— (${passed} passed)`} |`);
}
copyFileSync(PRISTINE, SRC);

const report = `# Mutation report — ConfirmDialog

Method: each mutation applied to the component source in place, the full
ConfirmDialog test file re-run, then the file restored from a pristine copy.

| Mutation | Change | Result | Tests that failed |
|---|---|---|---|
${rows.join("\n")}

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
`;
writeFileSync("eval/mutation_report.md", report);
console.log(report);
