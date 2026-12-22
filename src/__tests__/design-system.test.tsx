import { useRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Modal } from "../design-system";

function Harness() {
  const [open, setOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open dialog</button>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy="t" describedBy="d" initialFocusRef={cancelRef}>
        <h2 id="t">Title</h2>
        <p id="d">Body</p>
        <button ref={cancelRef} onClick={() => setOpen(false)}>Cancel</button>
        <Button variant="danger">Delete</Button>
      </Modal>
    </>
  );
}

test("modal opens with dialog role, focuses initialFocusRef, Escape closes and restores focus", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  const trigger = screen.getByRole("button", { name: "Open dialog" });
  await user.click(trigger);
  expect(screen.getByRole("dialog", { name: "Title" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

test("modal trap skips disabled controls (E1 regression)", async () => {
  const user = userEvent.setup();
  render(
    <Modal open onClose={() => {}} labelledBy="t">
      <h2 id="t">Title</h2>
      <button disabled>Disabled</button>
      <button>Only enabled</button>
    </Modal>,
  );
  const enabled = screen.getByRole("button", { name: "Only enabled" });
  expect(enabled).toHaveFocus();
  await user.tab();
  expect(enabled).toHaveFocus();
});
