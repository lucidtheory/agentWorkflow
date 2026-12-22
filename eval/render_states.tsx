/** Run: npx vite-node eval/render_states.tsx
 *  Drives ConfirmDialog through its states in jsdom and writes the rendered
 *  dialog markup per state to eval/rendered/*.html — input for the critic. */
import { JSDOM } from "jsdom";
import { writeFileSync, mkdirSync } from "node:fs";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});
for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (!(key in globalThis)) (globalThis as any)[key] = (dom.window as any)[key];
}
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const { act, useState } = await import("react");
const { createRoot } = await import("react-dom/client");
const { ConfirmDialog } = await import("../src/components/ConfirmDialog");

const { createElement: h } = await import("react");

function App({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [open, setOpen] = useState(true);
  return h("div", null, [
    h("button", { key: "t", onClick: () => setOpen(true) }, "Delete “Paris photos”"),
    h(ConfirmDialog, {
      key: "d",
      open,
      collectionName: "Paris photos",
      onCancel: () => setOpen(false),
      onConfirm,
      onDeleted: () => setOpen(false),
    }),
  ]);
}

const flush = () => act(() => new Promise((r) => setTimeout(r, 0)));

async function snapshot(name: string, onConfirm: () => Promise<void>, drive?: () => void) {
  document.body.innerHTML = "";
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => root.render(h(App, { onConfirm })));
  if (drive) {
    await act(async () => {
      drive();
      await new Promise((r) => setTimeout(r, 0));
    });
    await flush();
  }
  const dialog = document.querySelector("[role='dialog']")?.parentElement;
  writeFileSync(`eval/rendered/${name}.html`, dialog?.outerHTML ?? "NO DIALOG");
  console.log(name, "focused:", (document.activeElement as HTMLElement)?.textContent);
}

mkdirSync("eval/rendered", { recursive: true });
const never = () => new Promise<void>(() => {});
await snapshot("idle", never);
await snapshot("confirming", never, () => {
  (document.querySelectorAll("button")[2] as HTMLElement).click();
});
await snapshot("error", () => Promise.reject(new Error("network")), () => {
  (document.querySelectorAll("button")[2] as HTMLElement).click();
});
console.log("done");
