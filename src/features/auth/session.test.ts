import { getStoredSessionUser, setStoredSessionUser } from "./session";

beforeEach(() => {
  window.sessionStorage.clear();
});

test("returns the stored user when the session payload is valid", () => {
  window.sessionStorage.setItem(
    "user",
    JSON.stringify({ id: "user01", nickname: "유저01", newAlarm: 1 }),
  );

  expect(getStoredSessionUser()).toEqual({
    id: "user01",
    nickname: "유저01",
    newAlarm: 1,
  });
});

test("returns null when the stored user payload is malformed", () => {
  window.sessionStorage.setItem("user", "not-json");

  expect(getStoredSessionUser()).toBeNull();
});

test("stores a user session for later route reads", () => {
  setStoredSessionUser({ id: "user01", nickname: "유저01" });

  expect(getStoredSessionUser()).toEqual({ id: "user01", nickname: "유저01" });
});
