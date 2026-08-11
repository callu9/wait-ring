import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { SegmentedControl } from "./SegmentedControl";

test("moves selection with arrow keys from the focused tab", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  render(<SegmentedControl items={[{ label: "웨이팅", value: "wait" }, { label: "예약", value: "reserve" }]} label="내역 종류" onChange={onChange} value="wait" />);

  screen.getByRole("tab", { name: "웨이팅" }).focus();
  await user.keyboard("{ArrowRight}");

  expect(onChange).toHaveBeenCalledWith("reserve");
});
