import { render, screen } from "@testing-library/react";
import { TextField } from "./TextField";

test("connects its error message to the labeled input", () => {
  render(<TextField error="아이디를 입력하세요" id="login-id" label="아이디" />);

  expect(screen.getByLabelText("아이디")).toHaveAttribute("aria-describedby", "login-id-error");
  expect(screen.getByRole("alert")).toHaveTextContent("아이디를 입력하세요");
});
