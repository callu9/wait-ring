import { render, screen } from "@testing-library/react";
import { AppButton } from "./AppButton";

test("disables its action while loading", () => {
  render(<AppButton loading>웨이팅 신청</AppButton>);

  expect(screen.getByRole("button", { name: "처리 중" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "처리 중" })).toHaveAttribute("aria-busy", "true");
});
