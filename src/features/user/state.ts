import type { Store } from "@/features/store/store";

// 앱 상태와 그 전이. 전부 순수 함수이며, 조건을 어기면 받은 상태를 그대로 돌려준다.

export type WaitStatus = "waiting" | "called" | "done" | "canceled";
export type Wait = {
  id: string;
  storeId: number;
  /** 등록할 때의 매장 이름. 알림 문구에 쓴다. 이 필드가 생기기 전에 저장된 기록에는 없다. */
  storeName?: string;
  /** 대기번호 */
  number: number;
  /** 내 앞에 남은 팀 수 */
  ahead: number;
  initialAhead: number;
  adults: number;
  children: number;
  createdAt: number;
  endedAt?: number;
  status: WaitStatus;
};
export type Reservation = {
  id: string;
  storeId: number;
  /** 예약할 때의 매장 이름. 알림 문구에 쓴다. 이 필드가 생기기 전에 저장된 기록에는 없다. */
  storeName?: string;
  /** YYYY-MM-DD (기기 현지 시각) */
  date: string;
  /** HH:mm */
  time: string;
  people: number;
  createdAt: number;
  status: "booked" | "canceled";
};
export type Review = { id: string; storeId: number; visitId: string; rating: number; content: string; createdAt: number };
export type Alarm = { id: string; title: string; body: string; href: string; createdAt: number; read: boolean };

/** 한 닉네임에 딸린 기록. 로그아웃하면 통째로 보관했다가 같은 닉네임으로 돌아오면 되돌린다. */
type UserData = { likedIds: number[]; waits: Wait[]; reservations: Reservation[]; reviews: Review[]; alarms: Alarm[] };

export type AppState = UserData & {
  user: { nickname: string } | null;
  /** 기기에 딸린 값이라 로그아웃해도 남는다. */
  recentSearches: string[];
  /** 로그아웃한 닉네임들의 기록 */
  savedUsers: (UserData & { nickname: string })[];
};

const emptyData: UserData = { likedIds: [], waits: [], reservations: [], reviews: [], alarms: [] };

export const emptyState: AppState = { user: null, ...emptyData, recentSearches: [], savedUsers: [] };

function pickData({ likedIds, waits, reservations, reviews, alarms }: UserData): UserData {
  return { likedIds, waits, reservations, reviews, alarms };
}

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 10;
export const MAX_PARTY = 10;
export const MAX_RESERVATION_PEOPLE = 8;
export const REVIEW_MIN = 10;
export const REVIEW_MAX = 300;
const MAX_RECENT_SEARCHES = 8;

type Raw = Record<string, unknown>;
type FieldType = "string" | "number" | "boolean";

/** 필드 타입이 맞고 extra 조건도 통과하는 객체만 받아들이는 검사 함수를 만든다. */
function shaped(fields: Record<string, FieldType>, extra: (item: Raw) => boolean = () => true) {
  return (item: unknown) =>
    typeof item === "object" &&
    item !== null &&
    Object.entries(fields).every(([key, type]) => typeof (item as Raw)[key] === type) &&
    extra(item as Raw);
}

// 매장 목록은 서버에만 있어서 여기서는 매장 id 의 모양만 본다. 없는 매장을 가리키는 진행 중 웨이팅·예약은 화면이 기록의 매장 이름으로 보여 주고 취소할 수 있게 하며, 지난 기록은 건너뛴다.
const validStoreRef = (item: Raw) =>
  Number.isInteger(item.storeId) && (item.storeId as number) > 0 && (item.storeName === undefined || typeof item.storeName === "string");
const oneOf = (value: unknown, allowed: string[]) => allowed.includes(value as string);

const validWait = shaped(
  { id: "string", storeId: "number", number: "number", ahead: "number", initialAhead: "number", adults: "number", children: "number", createdAt: "number" },
  (item) => validStoreRef(item) && oneOf(item.status, ["waiting", "called", "done", "canceled"]),
);
const validReservation = shaped(
  { id: "string", storeId: "number", date: "string", time: "string", people: "number", createdAt: "number" },
  (item) =>
    validStoreRef(item) &&
    oneOf(item.status, ["booked", "canceled"]) &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date as string) &&
    /^\d{2}:\d{2}$/.test(item.time as string),
);
const validReview = shaped({ id: "string", storeId: "number", visitId: "string", rating: "number", content: "string", createdAt: "number" }, validStoreRef);
// 알림이 여는 주소는 "/my-wait/reserve" 같은 앱 안의 고정 경로다. 소문자·하이픈 구간만 허용해서 다른 사이트로 읽힐 문자를 모두 막는다.
const validAlarm = shaped(
  { id: "string", title: "string", body: "string", href: "string", createdAt: "number", read: "boolean" },
  (item) => /^(\/[a-z-]+)+$/.test(item.href as string),
);

/**
 * localStorage 에서 읽은 값을 상태로 받아들이기 전에 모양을 확인한다.
 * 모양이 틀린 원소는 버린다. 저장 형식을 바꾸면 저장 키의 버전을 올린다(없던 필드를 선택 항목으로 더하는 것은 예외).
 * shortcut: 숫자의 범위(음수, 지나치게 큰 값)는 보지 않는다. 손으로 고친 저장값에서만 생기며, 서버 저장으로 옮길 때 서버 검증으로 바꾼다.
 */
export function sanitize(value: unknown): AppState {
  if (typeof value !== "object" || value === null) return emptyState;
  const raw = value as Raw;
  const user = nicknameOf(raw.user);

  return {
    user: user ? { nickname: user } : null,
    ...sanitizeData(raw),
    recentSearches: Array.isArray(raw.recentSearches) ? raw.recentSearches.filter((item) => typeof item === "string") : [],
    // 보관해 둔 기록도 돌아오면 그대로 상태가 되므로 같은 검사를 거친다.
    savedUsers: (Array.isArray(raw.savedUsers) ? raw.savedUsers : []).flatMap((entry: unknown) => {
      const nickname = nicknameOf(entry);
      return nickname ? [{ nickname, ...sanitizeData(entry as Raw) }] : [];
    }),
  };
}

function nicknameOf(owner: unknown) {
  const nickname = (owner as { nickname?: unknown } | null | undefined)?.nickname;
  return typeof nickname === "string" && nickname ? nickname : null;
}

function sanitizeData(raw: Raw): UserData {
  const list = <T>(key: keyof UserData, valid: (item: unknown) => boolean) =>
    Array.isArray(raw[key]) ? (raw[key] as unknown[]).filter(valid) as T[] : [];

  return {
    likedIds: list<number>("likedIds", (item) => typeof item === "number"),
    waits: list<Wait>("waits", validWait),
    reservations: list<Reservation>("reservations", validReservation),
    reviews: list<Review>("reviews", validReview),
    alarms: list<Alarm>("alarms", validAlarm),
  };
}

function storeName(record: Wait | Reservation) {
  return record.storeName ?? "매장";
}

function withAlarm(state: AppState, now: number, title: string, body: string, href: string): AppState {
  const alarm: Alarm = { id: `a-${now}-${state.alarms.length}`, title, body, href, createdAt: now, read: false };
  return { ...state, alarms: [alarm, ...state.alarms] };
}

// ── 날짜 ──────────────────────────────────────────────

export function dateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "2026-12-11" → "12.11" */
function shortDate(key: string) {
  const [, month, day] = key.split("-").map(Number);
  return `${month}.${day}`;
}

export function reservationTimestamp(date: string, time: string) {
  return new Date(`${date}T${time}:00`).getTime();
}

/** 오늘부터 7일. 예약 날짜 선택에 쓴다. */
export function reservationDates(now: number) {
  return Array.from({ length: 7 }, (_, offset) => {
    const day = new Date(now);
    day.setDate(day.getDate() + offset);
    return dateKey(day);
  });
}

// ── 계정 ──────────────────────────────────────────────

export function nicknameError(nickname: string) {
  const length = nickname.trim().length;
  if (length < NICKNAME_MIN || length > NICKNAME_MAX) return `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요.`;
  return null;
}

/** 같은 닉네임으로 보관해 둔 기록이 있으면 되돌리고, 없으면 빈 기록으로 시작한다. */
export function login(state: AppState, nickname: string): AppState {
  if (nicknameError(nickname)) return state;
  const name = nickname.trim();
  // 다른 닉네임으로 로그인된 채라면 그 기록부터 보관한다.
  const base = logout(state);
  const saved = base.savedUsers.find((entry) => entry.nickname === name);
  return {
    ...base,
    ...pickData(saved ?? emptyData),
    user: { nickname: name },
    savedUsers: base.savedUsers.filter((entry) => entry.nickname !== name),
  };
}

/** 계정이 없는 데모 로그인이라 기록을 닉네임에 묶어 보관한다. 다음 닉네임이 이전 기록을 물려받지 않도록 화면에서는 비운다. */
export function logout(state: AppState): AppState {
  if (!state.user) return state;
  const { nickname } = state.user;
  return {
    ...emptyState,
    recentSearches: state.recentSearches,
    // shortcut: 보관하는 닉네임 수에 제한이 없다. 한 브라우저에서 닉네임을 수천 개 쓰면 저장 공간이 차며, 서버 저장으로 옮기면 없어진다.
    savedUsers: [{ nickname, ...pickData(state) }, ...state.savedUsers.filter((entry) => entry.nickname !== nickname)],
  };
}

// ── 찜 ───────────────────────────────────────────────

export function toggleLike(state: AppState, storeId: number): AppState {
  if (!state.user) return state;
  const liked = state.likedIds.includes(storeId);
  return { ...state, likedIds: liked ? state.likedIds.filter((id) => id !== storeId) : [storeId, ...state.likedIds] };
}

// ── 웨이팅 ─────────────────────────────────────────────

export function activeWait(state: AppState) {
  return state.waits.find((wait) => wait.status === "waiting" || wait.status === "called") ?? null;
}

/** 웨이팅을 걸 수 없는 이유. 걸 수 있으면 null. */
export function waitBlockReason(state: AppState, store: Store) {
  if (!store.waitingOpen) return "오늘 웨이팅 접수가 마감됐어요.";
  const current = activeWait(state);
  if (!current) return null;
  return current.storeId === store.id
    ? "이미 이 매장에 웨이팅 중이에요."
    : `${storeName(current)}에 웨이팅 중이에요. 웨이팅은 한 번에 한 곳만 걸 수 있어요.`;
}

export function joinWait(state: AppState, store: Store, adults: number, children: number, now: number): AppState {
  const validParty =
    Number.isInteger(adults) && Number.isInteger(children) && adults >= 1 && children >= 0 && adults + children <= MAX_PARTY;
  if (!state.user || !validParty || waitBlockReason(state, store)) return state;

  const called = store.waitingTeams === 0;
  const wait: Wait = {
    id: `w-${now}`,
    storeId: store.id,
    storeName: store.name,
    number: store.servedToday + store.waitingTeams + 1,
    ahead: store.waitingTeams,
    initialAhead: store.waitingTeams,
    adults,
    children,
    createdAt: now,
    status: called ? "called" : "waiting",
  };
  const registered = withAlarm(
    { ...state, waits: [wait, ...state.waits] },
    now,
    "웨이팅이 등록됐어요",
    `${store.name} · 대기번호 ${wait.number}번`,
    "/my-wait",
  );
  return called ? withAlarm(registered, now, "입장 차례예요", `${store.name}에 바로 입장할 수 있어요.`, "/my-wait") : registered;
}

function replaceWait(state: AppState, waitId: string, change: (wait: Wait) => Wait): AppState {
  return { ...state, waits: state.waits.map((wait) => (wait.id === waitId ? change(wait) : wait)) };
}

/** 내 앞 팀 하나가 입장했다. 매장 쪽 화면이 없어서 데모 버튼이 이 전이를 일으킨다. */
export function advanceWait(state: AppState, waitId: string, now: number): AppState {
  const wait = state.waits.find((item) => item.id === waitId);
  if (!wait || wait.status !== "waiting") return state;

  const ahead = Math.max(0, wait.ahead - 1);
  const next = replaceWait(state, waitId, (item) => ({ ...item, ahead, status: ahead === 0 ? "called" : "waiting" }));
  return ahead === 0
    ? withAlarm(next, now, "입장 차례예요", `${storeName(wait)}에서 호출했어요. 매장으로 와 주세요.`, "/my-wait")
    : next;
}

export function enterWait(state: AppState, waitId: string, now: number): AppState {
  const wait = state.waits.find((item) => item.id === waitId);
  if (!wait || wait.status !== "called") return state;
  return replaceWait(state, waitId, (item) => ({ ...item, status: "done", endedAt: now }));
}

export function cancelWait(state: AppState, waitId: string, now: number): AppState {
  const wait = state.waits.find((item) => item.id === waitId);
  if (!wait || (wait.status !== "waiting" && wait.status !== "called")) return state;
  return withAlarm(
    replaceWait(state, waitId, (item) => ({ ...item, status: "canceled", endedAt: now })),
    now,
    "웨이팅을 취소했어요",
    `${storeName(wait)} · 대기번호 ${wait.number}번`,
    "/etc/my-wait",
  );
}

// ── 예약 ──────────────────────────────────────────────

/** 예약할 수 없는 이유. 할 수 있으면 null. */
export function reserveBlockReason(state: AppState, store: Store, date: string, time: string, now: number) {
  if (!store.reservationOpen) return "지금은 예약을 받지 않아요.";
  if (!reservationDates(now).includes(date) || !store.reservationTimes.includes(time)) return "예약할 수 없는 날짜나 시간이에요.";
  if (reservationTimestamp(date, time) <= now) return "이미 지난 시간이에요.";
  const duplicated = state.reservations.some(
    (item) => item.status === "booked" && item.storeId === store.id && item.date === date && item.time === time,
  );
  return duplicated ? "같은 시간에 이미 예약이 있어요." : null;
}

export function reserve(state: AppState, store: Store, date: string, time: string, people: number, now: number): AppState {
  const validPeople = Number.isInteger(people) && people >= 1 && people <= MAX_RESERVATION_PEOPLE;
  if (!state.user || !validPeople || reserveBlockReason(state, store, date, time, now)) return state;

  const reservation: Reservation = { id: `r-${now}`, storeId: store.id, storeName: store.name, date, time, people, createdAt: now, status: "booked" };
  return withAlarm(
    { ...state, reservations: [reservation, ...state.reservations] },
    now,
    "예약이 확정됐어요",
    `${store.name} · ${shortDate(date)} ${time} · ${people}명`,
    "/my-wait/reserve",
  );
}

function isVisited(reservation: Reservation, now: number) {
  return reservation.status === "booked" && reservationTimestamp(reservation.date, reservation.time) <= now;
}

export function upcomingReservations(state: AppState, now: number) {
  return state.reservations
    .filter((item) => item.status === "booked" && !isVisited(item, now))
    .sort((a, b) => reservationTimestamp(a.date, a.time) - reservationTimestamp(b.date, b.time));
}

export function pastReservations(state: AppState, now: number) {
  return state.reservations.filter((item) => item.status === "canceled" || isVisited(item, now));
}

export function cancelReservation(state: AppState, reservationId: string, now: number): AppState {
  const reservation = state.reservations.find((item) => item.id === reservationId);
  if (!reservation || reservation.status !== "booked" || isVisited(reservation, now)) return state;
  return withAlarm(
    {
      ...state,
      reservations: state.reservations.map((item) => (item.id === reservationId ? { ...item, status: "canceled" } : item)),
    },
    now,
    "예약을 취소했어요",
    `${storeName(reservation)} · ${shortDate(reservation.date)} ${reservation.time}`,
    "/etc/my-wait/reserve",
  );
}

// ── 리뷰 ──────────────────────────────────────────────

/** 방문을 마친 웨이팅·예약의 매장 id. 방문 전이거나 없는 건이면 null. */
function visitedStoreId(state: AppState, visitId: string, now: number) {
  const wait = state.waits.find((item) => item.id === visitId);
  if (wait) return wait.status === "done" ? wait.storeId : null;
  const reservation = state.reservations.find((item) => item.id === visitId);
  return reservation && isVisited(reservation, now) ? reservation.storeId : null;
}

export function reviewError(rating: number, content: string) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return "별점을 선택해 주세요.";
  const length = content.trim().length;
  if (length < REVIEW_MIN || length > REVIEW_MAX) return `리뷰는 ${REVIEW_MIN}~${REVIEW_MAX}자로 써 주세요.`;
  return null;
}

export function addReview(state: AppState, visitId: string, rating: number, content: string, now: number): AppState {
  const storeId = visitedStoreId(state, visitId, now);
  const alreadyWritten = state.reviews.some((review) => review.visitId === visitId);
  if (!state.user || storeId === null || alreadyWritten || reviewError(rating, content)) return state;

  const review: Review = { id: `v-${now}`, storeId, visitId, rating, content: content.trim(), createdAt: now };
  return { ...state, reviews: [review, ...state.reviews] };
}

export function deleteReview(state: AppState, reviewId: string): AppState {
  return { ...state, reviews: state.reviews.filter((review) => review.id !== reviewId) };
}

// ── 알림 ──────────────────────────────────────────────

export function unreadCount(state: AppState) {
  return state.alarms.filter((alarm) => !alarm.read).length;
}

export function readAlarm(state: AppState, alarmId: string): AppState {
  return { ...state, alarms: state.alarms.map((alarm) => (alarm.id === alarmId ? { ...alarm, read: true } : alarm)) };
}

export function readAllAlarms(state: AppState): AppState {
  return { ...state, alarms: state.alarms.map((alarm) => ({ ...alarm, read: true })) };
}

export function deleteAlarm(state: AppState, alarmId: string): AppState {
  return { ...state, alarms: state.alarms.filter((alarm) => alarm.id !== alarmId) };
}

// ── 최근 검색어 ───────────────────────────────────────────

export function addRecentSearch(state: AppState, keyword: string): AppState {
  const value = keyword.trim();
  if (!value || state.recentSearches[0] === value) return state;
  return { ...state, recentSearches: [value, ...state.recentSearches.filter((item) => item !== value)].slice(0, MAX_RECENT_SEARCHES) };
}

export function removeRecentSearch(state: AppState, keyword: string): AppState {
  return { ...state, recentSearches: state.recentSearches.filter((item) => item !== keyword) };
}

export function clearRecentSearches(state: AppState): AppState {
  return { ...state, recentSearches: [] };
}
