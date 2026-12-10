// 서버 메모리의 매장별 대기열. 프로세스가 다시 뜨면 비워진다.
// stores.ts 가 이 파일을 가져오므로 여기서는 stores.ts 를 가져오지 않는다. 매장은 부르는 쪽이 넘긴다.
// 확인과 쓰기 사이에 await 를 두지 않는다. 그래서 같은 요청이 두 번 와도 한 건만 접수된다.
import "server-only";
import type { Store } from "@/features/store/store";
import type { Wait, WaitErrorCode } from "@/features/waiting/api";
import { MAX_PARTY } from "@/features/user/state";

type ServerWait = Omit<Wait, "ahead" | "status"> & {
  owner: string;
  /** 매장을 가로지른 접수 순서. 같은 밀리초에 접수한 기록도 최신순으로 정렬한다. */
  seq: number;
  state: "active" | "done" | "canceled";
};
/** phantoms 는 목업의 "다른 손님" 팀 수다. 실제 웨이팅보다 항상 앞에 있다. */
type Queue = { phantoms: number; nextNumber: number; waits: ServerWait[] };

export type Failure = WaitErrorCode | "not-found" | "invalid-party";
export type Result<T> = { ok: T } | { error: Failure };

// 개발 서버의 다시 불러오기와 번들 분리에도 하나만 남도록 globalThis 에 둔다.
// shortcut: 끝난 웨이팅을 지우지 않고 인스턴스끼리 나누지 않는다. 영속 저장(4단계)에서 DB 로 옮긴다.
const globalMemory = globalThis as typeof globalThis & { waitringMemory?: { queues: Map<number, Queue>; seq: number } };
const memory = (globalMemory.waitringMemory ??= { queues: new Map(), seq: 0 });

function queueOf(store: Store) {
  let queue = memory.queues.get(store.id);
  if (!queue) {
    queue = { phantoms: store.waitingTeams, nextNumber: store.servedToday + store.waitingTeams + 1, waits: [] };
    memory.queues.set(store.id, queue);
  }
  return queue;
}

const isActive = (wait: ServerWait) => wait.state === "active";
const everyWait = () => [...memory.queues.values()].flatMap((queue) => queue.waits);

function view(wait: ServerWait): Wait {
  const { owner, seq, state, ...record } = wait;
  const queue = memory.queues.get(wait.storeId)!;
  const ahead = isActive(wait) ? queue.phantoms + queue.waits.slice(0, queue.waits.indexOf(wait)).filter(isActive).length : 0;
  return { ...record, ahead, status: state === "active" ? (ahead === 0 ? "called" : "waiting") : state };
}

function end(wait: ServerWait, state: "done" | "canceled") {
  wait.state = state;
  wait.endedAt = Date.now();
}

/** 매장의 현재 대기 팀 수. 대기열을 아직 만들지 않은 매장은 목업 값 그대로다. */
export function waitingTeams(store: Store) {
  const queue = memory.queues.get(store.id);
  return queue ? queue.phantoms + queue.waits.filter(isActive).length : store.waitingTeams;
}

export function listWaits(owner: string): Wait[] {
  return everyWait()
    .filter((wait) => wait.owner === owner)
    .sort((a, b) => b.seq - a.seq)
    .map(view);
}

export function joinWait(owner: string, store: Store, adults: number, children: number): Result<Wait> {
  if (!store.waitingOpen) return { error: "closed" };
  if (everyWait().some((wait) => wait.owner === owner && isActive(wait))) return { error: "already-waiting" };
  const validParty =
    Number.isInteger(adults) && Number.isInteger(children) && adults >= 1 && children >= 0 && adults + children <= MAX_PARTY;
  if (!validParty) return { error: "invalid-party" };

  const queue = queueOf(store);
  const wait: ServerWait = {
    id: crypto.randomUUID(),
    owner,
    seq: ++memory.seq,
    storeId: store.id,
    storeName: store.name,
    number: queue.nextNumber++,
    initialAhead: waitingTeams(store),
    adults,
    children,
    createdAt: Date.now(),
    state: "active",
  };
  queue.waits.push(wait);
  return { ok: view(wait) };
}

/** 없는 것과 남의 것을 구분하지 않는다. */
function ownActiveWait(owner: string, id: string): Result<ServerWait> {
  const wait = everyWait().find((item) => item.id === id && item.owner === owner);
  if (!wait) return { error: "not-found" };
  return isActive(wait) ? { ok: wait } : { error: "ended" };
}

export function cancelWait(owner: string, id: string): Result<Wait> {
  const found = ownActiveWait(owner, id);
  if ("error" in found) return found;
  end(found.ok, "canceled");
  return { ok: view(found.ok) };
}

export function enterWait(owner: string, id: string): Result<Wait> {
  const found = ownActiveWait(owner, id);
  if ("error" in found) return found;
  if (view(found.ok).status !== "called") return { error: "not-called" };
  end(found.ok, "done");
  return { ok: view(found.ok) };
}

/** 점포가 맨 앞 팀을 들인다. 점포 화면(#28)이 생기기 전까지의 데모 동작이다. */
export function advanceQueue(store: Store): Result<{ waitingTeams: number }> {
  const queue = queueOf(store);
  if (queue.phantoms > 0) queue.phantoms -= 1;
  else {
    const head = queue.waits.find(isActive);
    if (!head) return { error: "queue-empty" };
    end(head, "done");
  }
  return { ok: { waitingTeams: waitingTeams(store) } };
}

/** 테스트에서 쓴다. */
export function resetWaits() {
  memory.queues.clear();
  memory.seq = 0;
}
