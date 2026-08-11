import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { AlarmScreen, LoginScreen } from "./UserScreens";

test("provides visible labels for login fields", () => {
  render(<LoginScreen />);

  expect(screen.getByLabelText("아이디")).toBeRequired();
  expect(screen.getByLabelText("비밀번호")).toHaveAttribute("type", "password");
});

test("announces an alarm deletion", async () => {
  const user = userEvent.setup();
  render(<AlarmScreen />);

  await user.click(screen.getByRole("button", { name: /호랑이식당 롯데영등포점 예약 완료 알림 삭제/ }));

  expect(screen.getByRole("status")).toHaveTextContent("알림을 삭제했습니다.");
});
