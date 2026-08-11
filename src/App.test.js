import { render, screen } from "@testing-library/react";
import HomePage from "./app/page";

test("renders the renewed Wait-Ring discovery home", () => {
  render(<HomePage />);

  expect(screen.getByRole("heading", { name: "기다림을 줄이고, 맛있는 시간을 늘려요." })).toBeInTheDocument();
  expect(screen.getByText("지금 인기 있는 맛집")).toBeInTheDocument();
});
