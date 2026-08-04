import { render, screen } from "@testing-library/react";
import { LoginScreen } from "./UserScreens";

test("provides visible labels for login fields", () => {
  render(<LoginScreen />);

  expect(screen.getByLabelText("아이디")).toBeRequired();
  expect(screen.getByLabelText("비밀번호")).toHaveAttribute("type", "password");
});
