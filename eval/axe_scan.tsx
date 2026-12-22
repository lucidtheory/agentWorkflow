/** Run: npx vite-node eval/axe_scan.tsx
 *  Standalone axe-core scan per state — writes literal violations output
 *  to eval/axe_scan.json so the scan evidence is the tool's own output,
 *  not just a passing assertion. */
import { JSDOM } from "jsdom";
import { writeFileSync } from "node:fs";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});
for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (!(key in globalThis)) (globalThis as any)[key] = (dom.window as any)[key];
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const { act, useState, createElement: h } = await import("react");
const { createRoot } = await import("react-dom/client");
const axe = (await import("axe-core")).default;
const { ConfirmDialog } = await import("../src/components/ConfirmDialog");

function App({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [open, setOpen] = useState(true);
  return h("div", null, [
    h("button", { key: "t" }, "trigger"),
    h(ConfirmDialog, {
      key: "d", open, collectionName: "Paris photos",
      onCancel: () => setOpen(false), onConfirm, onDeleted: () => setOpen(false),
    }),
  ]);
}

const flush = async () => { await act(async () => { await new Promise((r) => setTimeout(r, 10)); }); };

const report: Record<string, { violations: unknown[]; pass_rule_ids: string[]; incomplete_rule_ids: string[] }> = {};
for (const [state, onConfirm, clickDelete] of [
  ["idle", () => new Promise<void>(() => {}), false],
  ["confirming", () => new Promise<void>(() => {}), true],
  ["error", () => Promise.reject(new Error("network")), true],
] as const) {
  document.body.innerHTML = "";
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => root.render(h(App, { onConfirm })));
  if (clickDelete) {
    (document.querySelectorAll("button")[2] as HTMLElement).click();
    await flush();
  }
  const results = await axe.run(document.body);
  report[state] = {
    violations: results.violations,
    pass_rule_ids: results.passes.map((p) => p.id),
    incomplete_rule_ids: results.incomplete.map((p) => p.id),
  };
  console.log(state, "violations:", results.violations.length,
    "passes:", results.passes.length, "incomplete:", results.incomplete.length);
}
writeFileSync("eval/axe_scan.json", JSON.stringify(report, null, 2));
console.log("written eval/axe_scan.json");
