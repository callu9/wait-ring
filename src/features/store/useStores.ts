"use client";

import { useEffect, useReducer, useState } from "react";
import type { Store } from "./store";

// 탭이 열려 있는 동안 한 번 받은 매장은 다시 묻지 않는다. null 은 서버에 없는 매장이다.
// shortcut: 대기 팀 수처럼 바뀌는 값도 처음 받은 값에 머문다. 대기열을 서버가 갖게 되면(3단계) 다시 받도록 바꾼다.
const cache = new Map<number, Store | null>();
const inflight = new Map<number, Promise<void>>();

/** 아직 받지 않은 매장만 한 번에 묻는다. 다른 화면이 이미 묻고 있는 매장은 그 요청을 기다린다. */
function load(ids: number[]) {
  const fresh = ids.filter((id) => !inflight.has(id));
  if (fresh.length > 0) {
    const request = fetch(`/api/stores?ids=${fresh.join(",")}`)
      .then((response) => {
        if (!response.ok) throw new Error(`매장 요청 실패: ${response.status}`);
        return response.json() as Promise<Store[]>;
      })
      .then((list) => {
        for (const id of fresh) cache.set(id, list.find((store) => store.id === id) ?? null);
      })
      .finally(() => fresh.forEach((id) => inflight.delete(id)));
    fresh.forEach((id) => inflight.set(id, request));
  }
  return Promise.all(ids.map((id) => inflight.get(id)));
}

export type StoresStatus = "ready" | "loading" | "error";

/**
 * 브라우저에 저장된 기록이 가리키는 매장을 /api/stores 에서 받아 온다.
 * stores 에는 받은 매장만 들어 있다. 서버에 없는 매장은 끝까지 빠진다.
 */
export function useStores(ids: number[]) {
  const missing = [...new Set(ids)].filter((id) => !cache.has(id)).sort((a, b) => a - b);
  const key = missing.join(",");
  const [, loaded] = useReducer((count: number) => count + 1, 0);
  const [failed, setFailed] = useState<{ key: string } | null>(null);

  useEffect(() => {
    if (!key || failed?.key === key) return;
    let active = true;
    load(key.split(",").map(Number)).then(
      () => active && loaded(),
      () => active && setFailed({ key }),
    );
    return () => {
      active = false;
    };
  }, [key, failed]);

  const stores = new Map<number, Store>();
  for (const id of ids) {
    const store = cache.get(id);
    if (store) stores.set(id, store);
  }
  const status: StoresStatus = !key ? "ready" : failed?.key === key ? "error" : "loading";

  return { stores, status, retry: () => setFailed(null) };
}
