import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { ConfirmDialog } from "../components/ConfirmDialog";
import type { ConfirmDialogProps } from "../components/ConfirmDialog";

function deferred<T = void>() {
  let resolve!: (v: T | PromiseLike<T>) => void;
  let reject!: (e?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function Harness(
  props: Partial<ConfirmDialogProps> & { onConfirm?: () => Promise<void> },
) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(true)}>Delete “Paris photos”</button>
      <ConfirmDialog
        open={open}
        collectionName="Paris photos"
        onCancel={() => setOpen(false)}
        onConfirm={() => Promise.resolve()}
        {...props}
        onDeleted={() => {
          props.onDeleted?.();
          setOpen(false);
        }}
      />
    </div>
  );
}

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  const trigger = screen.getByRole("button", { name: "Delete “Paris photos”" });
  await user.click(trigger);
  return trigger;
};

test("AC1: dialog is named by its title and described by the permanence warning", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  await openDialog(user);
  const dialog = screen.getByRole("dialog", { name: "Delete “Paris photos”?" });
  expect(dialog).toHaveAccessibleDescription(
    /permanently delete this collection.*can’t be undone/i,
  );
});

test("AC2: Cancel closes the dialog with no side effects", async () => {
  const onCancel = vi.fn();
  const onConfirm = vi.fn(() => Promise.resolve());
  const user = userEvent.setup();
  render(<Harness onCancel={onCancel} onConfirm={onConfirm} />);
  await openDialog(user);
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
});

test("AC3: repeated activations during flight call onConfirm exactly once", async () => {
  const d = deferred();
  const onConfirm = vi.fn(() => d.promise);
  const user = userEvent.setup();
  render(<Harness onConfirm={onConfirm} />);
  await openDialog(user);
  const del = screen.getByRole("button", { name: "Delete collection" });
  await user.click(del);
  await user.click(del);
  await user.keyboard("{Enter}");
  expect(onConfirm).toHaveBeenCalledTimes(1);
  d.resolve();
});

test("AC4: while confirming, Escape, scrim, and both controls are inert", async () => {
  const d = deferred();
  const onCancel = vi.fn();
  const user = userEvent.setup();
  render(<Harness onCancel={onCancel} onConfirm={() => d.promise} />);
  await openDialog(user);
  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  expect(screen.getByRole("status")).toHaveTextContent("Deleting collection");
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("button", { name: "Delete collection" })).toHaveAttribute("aria-disabled", "true");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.keyboard("{Escape}");
  const scrim = screen.getByRole("dialog").parentElement!;
  fireEvent.mouseDown(scrim);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  expect(onCancel).not.toHaveBeenCalled();
  d.resolve();
});

test("AC5: a failed delete announces an alert and allows retry or cancel", async () => {
  const d1 = deferred();
  const d2 = deferred();
  const onConfirm = vi
    .fn<() => Promise<void>>()
    .mockImplementationOnce(() => d1.promise)
    .mockImplementationOnce(() => d2.promise);
  const user = userEvent.setup();
  render(<Harness onConfirm={onConfirm} />);
  await openDialog(user);
  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  d1.reject(new Error("network"));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "The collection couldn’t be deleted",
  );
  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  expect(onConfirm).toHaveBeenCalledTimes(2);
  d2.reject(new Error("network"));
  await screen.findByRole("alert");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("AC6: focus starts on Cancel, Tab cycles inside the dialog, focus returns to trigger", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  const trigger = await openDialog(user);
  const cancel = screen.getByRole("button", { name: "Cancel" });
  const del = screen.getByRole("button", { name: "Delete collection" });
  expect(cancel).toHaveFocus();
  await user.tab();
  expect(del).toHaveFocus();
  await user.tab();
  expect(cancel).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
});

test("AC6/AC7: success path closes the dialog and calls onDeleted", async () => {
  const d = deferred();
  const onDeleted = vi.fn();
  const user = userEvent.setup();
  render(<Harness onConfirm={() => d.promise} onDeleted={onDeleted} />);
  await openDialog(user);
  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  d.resolve();
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(onDeleted).toHaveBeenCalledTimes(1);
});

test("AC4/R3: Tab during confirming stays inside the dialog", async () => {
  const d = deferred();
  const user = userEvent.setup();
  render(<Harness onConfirm={() => d.promise} />);
  await openDialog(user);
  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  const cancel = screen.getByRole("button", { name: "Cancel" });
  const del = screen.getByRole("button", { name: "Delete collection" });
  await user.tab();
  expect([cancel, del]).toContain(document.activeElement);
  await user.tab();
  expect([cancel, del]).toContain(document.activeElement);
  await user.tab();
  expect([cancel, del]).toContain(document.activeElement);
  d.resolve();
});

test("R8/F10: after an error and close, reopening shows a clean idle state", async () => {
  const d = deferred();
  const user = userEvent.setup();
  render(<Harness onConfirm={() => d.promise} />);
  await openDialog(user);
  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  d.reject(new Error("network"));
  await screen.findByRole("alert");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await openDialog(user);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Delete collection" })).toBeEnabled();
});

test("DoD: axe reports zero violations in idle, confirming, and error states", async () => {
  const user = userEvent.setup();
  const pending = deferred();
  const rejected = deferred();
  const onConfirm = vi
    .fn<() => Promise<void>>()
    .mockImplementationOnce(() => pending.promise)
    .mockImplementationOnce(() => rejected.promise);
  const { container } = render(<Harness onConfirm={onConfirm} />);
  await openDialog(user);

  expect((await axe.run(container)).violations).toEqual([]);

  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  expect(screen.getByRole("status")).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);

  pending.resolve();
  await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
  // re-open into error state
  await openDialog(user);
  await user.click(screen.getByRole("button", { name: "Delete collection" }));
  rejected.reject(new Error("network"));
  await screen.findByRole("alert");
  expect((await axe.run(container)).violations).toEqual([]);
});
