import { render, screen } from "@testing-library/react";
import { FilterChip } from "./FilterChip";

test("exposes its selected state", () => {
  render(<FilterChip selected>웨이팅 가능</FilterChip>);

  expect(screen.getByRole("button", { name: "웨이팅 가능" })).toHaveAttribute("aria-pressed", "true");
});
