import { render, screen } from "@testing-library/react";
import BottomNavigation from "./BottomNavigation";

jest.mock("next/navigation", () => ({ usePathname: () => "/" }));

test("marks the tab of a nested route as current", () => {
  render(<BottomNavigation pathname="/search/%EB%B2%84%EA%B1%B0" />);

  expect(screen.getByRole("link", { name: "홈" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "검색" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "웨이팅" })).not.toHaveAttribute("aria-current");
});

test.each(["/store/1", "/login", "/alarm", "/etc/review"])("hides on the pushed screen %s", (pathname) => {
  render(<BottomNavigation pathname={pathname} />);

  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});
