import { render, screen } from "@testing-library/react";
import { AppButton } from "./AppButton";

test("defaults to a non-submitting button and honors disabled", () => {
  render(<AppButton disabled>웨이팅 등록</AppButton>);

  expect(screen.getByRole("button", { name: "웨이팅 등록" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "웨이팅 등록" })).toHaveAttribute("type", "button");
});
