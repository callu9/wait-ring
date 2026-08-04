import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { AppDialog } from "./AppDialog";

test("traps focus, closes, and restores focus to its trigger", async () => {
  const user = userEvent.setup();
  const onClose = jest.fn();
  const trigger = document.createElement("button");
  document.body.append(trigger);
  trigger.focus();
  const { rerender } = render(<AppDialog onClose={onClose} open title="사진 확대"><button>첫 제어</button></AppDialog>);

  expect(screen.getByRole("button", { name: "닫기" })).toHaveFocus();
  await user.tab({ shift: true });
  expect(screen.getByRole("button", { name: "첫 제어" })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "닫기" }));
  expect(onClose).toHaveBeenCalledTimes(1);
  rerender(<AppDialog onClose={onClose} open={false} title="사진 확대"><button>첫 제어</button></AppDialog>);
  expect(trigger).toHaveFocus();
  trigger.remove();
});
