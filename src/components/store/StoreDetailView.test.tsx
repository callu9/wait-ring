import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import StoreDetailView from "./StoreDetailView";

const store = { id: 1, name: "테스트 식당", areaDetail: "서울시 테스트구", areaDong: "테스트동", liked: 2, review: "4.5", reviewNum: 1, openTime: "10:00", closeTime: "22:00", closeDay: "없음", images: ["https://example.com/photo.jpg"], menus: [], reviews: [], waitingFlag: true, reservationFlag: true };

test("opens an accessible photo dialog", async () => {
  const user = userEvent.setup();
  render(<StoreDetailView store={store} />);

  await user.click(screen.getByRole("button", { name: /테스트 식당 매장 사진/ }));

  expect(screen.getByRole("dialog", { name: "매장 사진 확대" })).toBeInTheDocument();
});

test("explains unavailable actions next to disabled CTAs", () => {
  render(<StoreDetailView store={{ ...store, reservationFlag: false, waitingFlag: false }} />);

  expect(screen.getByText("현재 웨이팅과 예약을 이용할 수 없습니다.")).toBeInTheDocument();
});
