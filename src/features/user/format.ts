import { dateKey } from "./state";

const WEEKDAYS = "일월화수목금토";

/** "오늘 12.10 (목)" 처럼 예약 날짜를 읽기 쉽게 만든다. */
export function dateLabel(key: string, now: number) {
  const date = new Date(`${key}T00:00:00`);
  const label = `${date.getMonth() + 1}.${date.getDate()} (${WEEKDAYS[date.getDay()]})`;
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (key === dateKey(new Date(now))) return `오늘 ${label}`;
  if (key === dateKey(tomorrow)) return `내일 ${label}`;
  return label;
}

export function dateTimeLabel(timestamp: number) {
  const date = new Date(timestamp);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getMonth() + 1}.${date.getDate()} (${WEEKDAYS[date.getDay()]}) ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function timeAgo(timestamp: number, now: number) {
  const minutes = Math.floor((now - timestamp) / 60000);
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  return dateTimeLabel(timestamp);
}

export function partyLabel(adults: number, children: number) {
  return children > 0 ? `성인 ${adults}명 · 아동 ${children}명` : `성인 ${adults}명`;
}
