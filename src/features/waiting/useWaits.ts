"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Store } from "@/features/store/store";
import type { StoresStatus } from "@/features/store/useStores";
import { addAlarm, logout, type AppState } from "@/features/user/state";
import { currentNickname, update, useAppState } from "@/features/user/useAppState";
import { advancePath, enterPath, waitPath, WAITS_PATH, type JoinRequest, type Wait, type WaitError, type WaitErrorCode, type WaitsResponse } from "./api";

export const POLL_MS = 5000;

type Snapshot = { owner: string | null; waits: Wait[] | null; failed: boolean };
const empty: Snapshot = { owner: null, waits: null, failed: false };

let snapshot = empty;
/** 요청을 새로 보낼 때마다 올린다. 앞선 요청의 늦은 응답은 버린다. */
let generation = 0;
let inflight: { owner: string; promise: Promise<void> } | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function publish(next: Snapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

/** 로그아웃할 때와 테스트에서 쓴다. 화면은 로컬 로그아웃으로 다시 그려지므로 알리지 않는다. */
export function resetWaitsCache() {
  generation += 1;
  inflight = null;
  snapshot = empty;
}

/** 서버 세션이 없어졌다. */
function expireSession() {
  update(logout);
  resetWaitsCache();
}

/** 알림은 이 브라우저에 남긴다. 그사이 로그아웃했거나 닉네임이 바뀌었으면 남기지 않는다. */
function alarm(owner: string, change: (state: AppState) => AppState) {
  update((state) => (state.user?.nickname === owner ? change(state) : state));
}

// id 를 웨이팅마다 정해 두어, 탭이 여럿이거나 여러 번 받아도 한 번만 알린다.
const calledAlarm = (owner: string, wait: Wait, body: string) =>
  alarm(owner, (state) => addAlarm(state, Date.now(), "입장 차례예요", body, "/my-wait", `a-called-${wait.id}`));

function receive(owner: string, waits: Wait[]) {
  const before = snapshot.owner === owner ? (snapshot.waits ?? []) : [];
  publish({ owner, waits, failed: false });
  for (const wait of waits) {
    if (wait.status === "called" && before.some((item) => item.id === wait.id && item.status === "waiting")) {
      calledAlarm(owner, wait, `${wait.storeName}에서 호출했어요. 매장으로 와 주세요.`);
    }
  }
}

function load(owner: string): Promise<void> {
  if (inflight?.owner === owner) return inflight.promise;
  const mine = ++generation;
  const promise = fetch(WAITS_PATH)
    .then(async (response) => {
      // 그사이 다른 탭에서 계정이 바뀌었으면 이 응답은 버린다.
      if (mine !== generation || currentNickname() !== owner) return;
      if (response.status === 401) return expireSession();
      if (!response.ok) throw new Error(`웨이팅 요청 실패: ${response.status}`);
      const waits = (await response.json()) as WaitsResponse;
      if (mine === generation && currentNickname() === owner) receive(owner, waits);
    })
    .catch(() => {
      // 이미 받은 목록이 있으면 그대로 보여 준다.
      if (mine === generation && currentNickname() === owner) publish({ owner, waits: snapshot.owner === owner ? snapshot.waits : null, failed: true });
    })
    .finally(() => {
      if (inflight?.promise === promise) inflight = null;
    });
  inflight = { owner, promise };
  return promise;
}

/** 바꾼 뒤에는 앞서 보낸 요청을 기다리지 않고 새로 받는다. */
function refetch(owner: string) {
  inflight = null;
  return load(owner);
}

/** "stale" 은 보낸 뒤에 계정이 바뀌어 응답을 버렸다는 뜻이다. */
export type MutationResult = "ok" | "stale" | "expired" | "failed" | "not-found" | WaitErrorCode;

/** 성공하면 onSuccess 를 부르고, 서버 상태가 화면과 달랐던 실패(404·409)까지 포함해 목록을 다시 받는다. */
async function mutate<T>(owner: string, path: string, init: RequestInit, onSuccess: (data: T) => void): Promise<MutationResult> {
  let result: MutationResult = "failed";
  try {
    const response = await fetch(path, init);
    const body: unknown = response.ok || response.status === 409 ? await response.json() : null;
    if (currentNickname() !== owner) return "stale";
    if (response.status === 401) {
      expireSession();
      return "expired";
    }
    if (response.ok) {
      onSuccess(body as T);
      result = "ok";
    } else if (response.status === 404) result = "not-found";
    else if (response.status === 409) result = (body as WaitError).code ?? "failed";
  } catch {
    return currentNickname() === owner ? "failed" : "stale";
  }
  if (result === "failed") return result;
  await refetch(owner);
  // 다시 받는 사이에 계정이 바뀌었으면, 결과에 따라 화면을 옮기지 않는다.
  return currentNickname() === owner ? result : "stale";
}

/** 서버가 돌려준 웨이팅을 목록에 먼저 반영한다. 다시 받기가 실패해도 화면이 맞고, 호출로 바뀌는 순간도 놓치지 않는다. */
function put(owner: string, wait: Wait) {
  generation += 1;
  const waits = snapshot.owner === owner ? (snapshot.waits ?? []) : [];
  const known = waits.some((item) => item.id === wait.id);
  publish({ owner, waits: known ? waits.map((item) => (item.id === wait.id ? wait : item)) : [wait, ...waits], failed: false });
}

function join(owner: string, body: JoinRequest) {
  const init = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
  return mutate<Wait>(owner, WAITS_PATH, init, (wait) => {
    put(owner, wait);
    alarm(owner, (state) => addAlarm(state, Date.now(), "웨이팅이 등록됐어요", `${wait.storeName} · 대기번호 ${wait.number}번`, "/my-wait"));
    if (wait.status === "called") calledAlarm(owner, wait, `${wait.storeName}에 바로 입장할 수 있어요.`);
  });
}

function cancel(owner: string, id: string) {
  return mutate<Wait>(owner, waitPath(id), { method: "DELETE" }, (wait) => {
    put(owner, wait);
    alarm(owner, (state) => addAlarm(state, Date.now(), "웨이팅을 취소했어요", `${wait.storeName} · 대기번호 ${wait.number}번`, "/etc/my-wait"));
  });
}

const enter = (owner: string, id: string) => mutate<Wait>(owner, enterPath(id), { method: "POST" }, (wait) => put(owner, wait));
const advance = (owner: string, storeId: number) => mutate(owner, advancePath(storeId), { method: "POST" }, () => {});

export function activeWait(waits: Wait[]) {
  return waits.find((wait) => wait.status === "waiting" || wait.status === "called") ?? null;
}

/** 웨이팅을 걸 수 없는 이유. 걸 수 있으면 null. 서버도 같은 조건을 다시 본다. */
export function waitBlockReason(current: Wait | null, store: Store) {
  if (!store.waitingOpen) return "오늘 웨이팅 접수가 마감됐어요.";
  if (!current) return null;
  return current.storeId === store.id
    ? "이미 이 매장에 웨이팅 중이에요."
    : `${current.storeName}에 웨이팅 중이에요. 웨이팅은 한 번에 한 곳만 걸 수 있어요.`;
}

export function shouldPoll(waits: Wait[] | null, visibility: DocumentVisibilityState) {
  return visibility === "visible" && activeWait(waits ?? []) !== null;
}

// 캐시의 주인이 아니라 지금 로그인한 사람으로 보낸다. 다른 탭에서 로그아웃했으면 보내지 않는다.
function poll() {
  const owner = currentNickname();
  if (owner && snapshot.owner === owner && shouldPoll(snapshot.waits, document.visibilityState)) load(owner);
}

function onFocus() {
  const owner = currentNickname();
  if (owner) load(owner);
}

// 구독자가 몇이든 타이머와 focus 리스너는 하나만 둔다.
function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    timer = setInterval(poll, POLL_MS);
    window.addEventListener("focus", onFocus);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    }
  };
}

/** 로그인한 사용자의 웨이팅. 화면을 열 때마다 다시 받고, 진행 중인 웨이팅이 있으면 주기적으로 받는다. */
export function useWaits() {
  const owner = useAppState().user?.nickname ?? null;
  const current = useSyncExternalStore(subscribe, () => snapshot, () => empty);

  useEffect(() => {
    if (owner) load(owner);
    // 첫 렌더는 저장값을 읽기 전이라 null 이므로, 실제로 로그아웃했을 때만 비운다.
    else if (!currentNickname()) resetWaitsCache();
  }, [owner]);

  const mine = owner !== null && current.owner === owner ? current : empty;
  const waits = mine.waits ?? [];
  const status: StoresStatus = owner === null || mine.waits ? "ready" : mine.failed ? "error" : "loading";
  const as = <A,>(run: (owner: string, argument: A) => Promise<MutationResult>) => (argument: A) =>
    owner === null ? Promise.resolve<MutationResult>("expired") : run(owner, argument);

  return {
    waits,
    active: activeWait(waits),
    status,
    retry: () => {
      if (!owner) return;
      publish({ owner, waits: null, failed: false });
      refetch(owner);
    },
    join: as(join),
    cancel: as(cancel),
    enter: as(enter),
    advance: as(advance),
  };
}
