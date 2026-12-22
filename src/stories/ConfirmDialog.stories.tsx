import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";

function useAutoConfirm() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current
      ?.querySelectorAll("button")[2]
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, []);
  return ref;
}

/** AC1 — idle: title names the collection, warning is the dialog description. */
export function Idle() {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
      <ConfirmDialog
        open={open}
        collectionName="Paris photos"
        onCancel={() => setOpen(false)}
        onConfirm={() => new Promise<void>(() => {})}
      />
    </div>
  );
}

/** AC4 — confirming: status announced, controls disabled, dismissal inert. */
export function Confirming() {
  const ref = useAutoConfirm();
  const [open, setOpen] = useState(true);
  return (
    <div ref={ref}>
      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
      <ConfirmDialog
        open={open}
        collectionName="Paris photos"
        onCancel={() => setOpen(false)}
        onConfirm={() => new Promise<void>(() => {})}
      />
    </div>
  );
}

/** AC5 — error: rejection keeps the dialog open with an alert + retry. */
export function Failure() {
  const ref = useAutoConfirm();
  const [open, setOpen] = useState(true);
  return (
    <div ref={ref}>
      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
      <ConfirmDialog
        open={open}
        collectionName="Paris photos"
        onCancel={() => setOpen(false)}
        onConfirm={() => Promise.reject(new Error("network"))}
      />
    </div>
  );
}

/** Full interactive flow — open, confirm, succeed, close. */
export function Playground() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
      <ConfirmDialog
        open={open}
        collectionName="Paris photos"
        onCancel={() => setOpen(false)}
        onConfirm={() => new Promise((r) => setTimeout(r, 1200))}
        onDeleted={() => setOpen(false)}
      />
    </div>
  );
}
