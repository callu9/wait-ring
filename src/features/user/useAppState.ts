"use client";

import { useState, useSyncExternalStore } from "react";
import { emptyState, sanitize, type AppState } from "./state";

// 형식이 바뀌면 버전을 올려 예전 데이터를 읽지 않게 한다.
const STORAGE_KEY = "waitring:v2";

let cache: AppState = emptyState;
let loaded = false;
const listeners = new Set<() => void>();

function read(): AppState {
  if (!loaded) {
    loaded = true;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      cache = stored ? sanitize(JSON.parse(stored)) : emptyState;
    } catch {
      cache = emptyState;
    }
  }
  return cache;
}

/** 렌더와 상관없이 지금 로그인한 닉네임. 늦게 온 응답이 누구 것인지 확인할 때 쓴다. */
export function currentNickname() {
  return read().user?.nickname ?? null;
}

/** 저장소를 다시 읽는다. 다른 탭이 바꿨을 때와 테스트에서 쓴다. */
export function reload() {
  loaded = false;
  listeners.forEach((listener) => listener());
}

export function update(change: (state: AppState) => AppState) {
  const next = change(read());
  if (next === cache) return;
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장 공간이 없거나 막혀 있어도 이번 탭에서는 계속 동작한다.
  }
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) reload();
}

// 구독자가 몇이든 storage 리스너는 하나만 둔다.
function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** 서버 렌더와 첫 클라이언트 렌더는 빈 상태로 맞춘다. */
export function useAppState() {
  return useSyncExternalStore(subscribe, read, () => emptyState);
}

const noopSubscribe = () => () => {};

/** 저장된 상태를 읽을 수 있게 된 뒤에만 true. 로그인 요구 문구가 깜빡이지 않게 하는 데 쓴다. */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** 화면이 열린 시각. 렌더 중에 시계를 직접 읽지 않으려고 상태로 고정한다. */
export function useNow() {
  return useState(() => Date.now())[0];
}
