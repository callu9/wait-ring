import { render, screen } from "@testing-library/react";
import { PageHeader } from "./PageHeader";

test("renders an accessible back link", () => {
  render(<PageHeader backHref="/search" title="매장 상세" />);

  expect(screen.getByRole("link", { name: "뒤로가기" })).toHaveAttribute("href", "/search");
  expect(screen.getByRole("heading", { name: "매장 상세" })).toBeInTheDocument();
});
