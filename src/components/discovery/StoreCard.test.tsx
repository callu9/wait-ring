import { render, screen } from "@testing-library/react";
import StoreCard from "./StoreCard";

const store = { id: 1, name: "고든램지 버거", areaDong: "신천동", imageUrl: "https://example.com/store.jpg", review: "4.8", liked: 3, keyword: ["버거"], waitingFlag: true, reservationFlag: false };

test("shows store availability without relying on color", () => {
  render(<StoreCard store={store} />);

  expect(screen.getByRole("link", { name: /고든램지 버거/ })).toHaveAttribute("href", "/store/1");
  expect(screen.getByText("웨이팅 가능")).toBeInTheDocument();
  expect(screen.getByText("예약 마감")).toBeInTheDocument();
});
