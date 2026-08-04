import { render, screen } from "@testing-library/react";
import HomePage from "./app/page";

test("renders the Wait-Ring migration foundation", () => {
  render(<HomePage />);

  expect(
    screen.getByRole("heading", { name: "Wait-Ring" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Migration foundation ready")).toBeInTheDocument();
});
