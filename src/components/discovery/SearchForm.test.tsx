import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import SearchForm from "./SearchForm";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

beforeEach(() => mockPush.mockClear());

test("goes to the encoded results address", async () => {
  render(<SearchForm />);

  await userEvent.type(screen.getByLabelText("매장 검색"), " 버거 맛집 {Enter}");

  expect(mockPush).toHaveBeenCalledWith("/search/%EB%B2%84%EA%B1%B0%20%EB%A7%9B%EC%A7%91");
});

test.each(["   ", ".", ".."])("does not navigate for %p, which cannot be a results address", async (keyword) => {
  render(<SearchForm />);

  await userEvent.type(screen.getByLabelText("매장 검색"), `${keyword}{Enter}`);

  expect(mockPush).not.toHaveBeenCalled();
});
