import { render, screen } from "@testing-library/react";
import HomePage from "./app/page";

test("renders the Wait-Ring discovery home", () => {
  render(<HomePage />);

  expect(screen.getByRole("heading", { name: "쉽고 빠른 원격 웨이팅, 웨이링" })).toBeInTheDocument();
  expect(screen.getByText("인기 웨이팅 맛집")).toBeInTheDocument();
});
