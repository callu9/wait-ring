"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { MAX_STORE_IDS, storesUrl, type StoresResponse } from "./api";
import type { Store } from "./store";

// 탭이 열려 있는 동안 받은 매장을 남겨 둔다. null 은 서버에 없는 매장이다.
const cache = new Map<number, Store | null>();
const inflight = new Map<number, Promise<void>>();

/**
 * 넘겨받은 매장을 묻는다. 서버가 한 번에 받는 수(MAX_STORE_IDS)씩 나눠 보낸다.
 * 다른 화면이 이미 묻고 있는 매장은 그 요청을 기다린다.
 */
function load(ids: number[]) {
  const fresh = ids.filter((id) => !inflight.has(id));
  for (let start = 0; start < fresh.length; start += MAX_STORE_IDS) {
    const chunk = fresh.slice(start, start + MAX_STORE_IDS);
    const request = fetch(storesUrl(chunk))
      .then((response) => {
        if (!response.ok) throw new Error(`매장 요청 실패: ${response.status}`);
        return response.json() as Promise<StoresResponse>;
      })
      .then((list) => {
        for (const id of chunk) cache.set(id, list.find((store) => store.id === id) ?? null);
      })
      .finally(() => chunk.forEach((id) => inflight.delete(id)));
    chunk.forEach((id) => inflight.set(id, request));
  }
  return Promise.all(ids.map((id) => inflight.get(id)));
}

export type StoresStatus = "ready" | "loading" | "error";

/**
 * 브라우저에 저장된 기록이 가리키는 매장을 /api/stores 에서 받아 온다.
 * stores 에는 받은 매장만 들어 있다. 서버에 없는 매장은 끝까지 빠진다.
 * 대기 팀 수는 바뀌므로, 받아 둔 매장은 바로 보여 주고 화면마다 한 번 뒤에서 다시 받는다.
 */
export function useStores(ids: number[]) {
  const wanted = [...new Set(ids)].sort((a, b) => a - b);
  const key = wanted.join(",");
  const asked = useRef(new Set<number>());
  const [, loaded] = useReducer((count: number) => count + 1, 0);
  const [failed, setFailed] = useState<{ key: string } | null>(null);

  useEffect(() => {
    if (failed?.key === key) return;
    const fresh = key ? key.split(",").map(Number).filter((id) => !asked.current.has(id)) : [];
    if (fresh.length === 0) return;
    fresh.forEach((id) => asked.current.add(id));
    load(fresh).then(loaded, () => {
      fresh.forEach((id) => asked.current.delete(id));
      setFailed({ key });
    });
  }, [key, failed]);

  const stores = new Map<number, Store>();
  for (const id of ids) {
    const store = cache.get(id);
    if (store) stores.set(id, store);
  }
  // 이미 가진 값이 있으면 다시 받기에 실패해도 그대로 보여 준다.
  const status: StoresStatus = wanted.every((id) => cache.has(id)) ? "ready" : failed?.key === key ? "error" : "loading";

  return { stores, status, retry: () => setFailed(null) };
}
