import { render, screen } from "@testing-library/react";
import BottomNavigation from "./BottomNavigation";

test("marks the matching nested route as the active navigation item", () => {
  render(<BottomNavigation pathname="/etc/review" />);

  expect(screen.getByRole("link", { name: "홈" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "더보기" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("link", { name: "검색" })).not.toHaveAttribute(
    "aria-current",
  );
});
