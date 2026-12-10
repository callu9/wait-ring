import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { PageHeader } from "./PageHeader";

const mockRouter = { back: jest.fn(), push: jest.fn() };
jest.mock("next/navigation", () => ({ useRouter: () => mockRouter }));

test("goes to the parent screen when there is no history to go back to", async () => {
  render(<PageHeader backHref="/search" title="알림" />);

  expect(screen.getByRole("heading", { name: "알림" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "뒤로가기" }));

  expect(window.history.length).toBe(1);
  expect(mockRouter.push).toHaveBeenCalledWith("/search");
  expect(mockRouter.back).not.toHaveBeenCalled();
});

test("renders a large title without a back button on tab roots", () => {
  render(<PageHeader title="찜" />);

  expect(screen.getByRole("heading", { level: 1, name: "찜" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "뒤로가기" })).not.toBeInTheDocument();
});
