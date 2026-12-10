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

test("keeps keyboard control after a click on non-interactive content", async () => {
  const user = userEvent.setup();
  const onClose = jest.fn();
  render(<AppDialog onClose={onClose} open title="예약하기"><p>안내 문구</p><button>확인</button></AppDialog>);

  await user.click(screen.getByText("안내 문구"));
  expect(screen.getByRole("dialog")).toHaveFocus();
  await user.tab({ shift: true });
  expect(screen.getByRole("button", { name: "확인" })).toHaveFocus();
  await user.click(screen.getByText("안내 문구"));
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("moves focus into the page when the element that opened it is gone", () => {
  const main = document.createElement("main");
  main.innerHTML = "<button>열기</button><a href='/'>본문 첫 링크</a>";
  document.body.append(main);
  const trigger = main.querySelector("button")!;
  trigger.focus();
  const { rerender } = render(<AppDialog onClose={jest.fn()} open title="취소 확인">내용</AppDialog>);

  trigger.remove();
  rerender(<AppDialog onClose={jest.fn()} open={false} title="취소 확인">내용</AppDialog>);

  expect(main.querySelector("a")).toHaveFocus();
  main.remove();
});
