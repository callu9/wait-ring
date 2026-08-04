"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import StoreList from "@/components/discovery/StoreList";
import { storePreviews } from "@/features/discovery/search";
import { setStoredSessionUser, useSessionUser } from "@/features/auth/session";
import { AppButton } from "@/components/ui/AppButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TextField } from "@/components/ui/TextField";
import { PageHeader } from "@/components/layout/PageHeader";

const alarms = [
  { id: 1, content: "호랑이식당 롯데영등포점 예약 완료", detail: "2022.00.00(월) 00:00 성인 0명" },
  { id: 2, content: "고든램지버거 입장 안내", detail: "2022.00.00(월) 00:00 성인 0명" },
  { id: 3, content: "고든램지버거 원격 웨이팅 등록", detail: "2022.00.00(월) 00:00 성인 0명" },
];

function PageFrame({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-xl px-5 pt-6"><PageHeader title={title} />{description && <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{description}</p>}<div className="mt-6">{children}</div></main>;
}

export function LoginScreen() {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id || !password) return;
    setStoredSessionUser({ id: "user01", nickname: "유저01", newAlarm: 1, wait: 3, reserve: 2, review: 3, point: 860 });
    window.location.assign("/");
  }

  return <PageFrame title="로그인"><form className="space-y-4 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5" onSubmit={login}><TextField id="login-id" label="아이디" onChange={(event) => setId(event.target.value)} placeholder="아이디를 입력하세요" required value={id} /><TextField id="login-password" label="비밀번호" onChange={(event) => setPassword(event.target.value)} placeholder="비밀번호를 입력하세요" required type="password" value={password} /><AppButton fullWidth type="submit">로그인</AppButton></form><p className="mt-5 text-center text-sm text-[var(--text-muted)]">계정이 없으신가요? <Link className="inline-flex min-h-11 items-center px-2 font-bold text-[var(--primary)] underline" href="/signup">회원가입</Link></p></PageFrame>;
}

export function SignupScreen() {
  return <PageFrame title="회원가입"><div className="space-y-3 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5"><AppButton fullWidth variant="secondary">네이버로 시작하기</AppButton><AppButton fullWidth variant="ghost">카카오로 시작하기</AppButton><Link className="flex min-h-11 items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white" href="/login">일반 회원가입 하기</Link></div><p className="mt-5 text-center text-sm text-[var(--text-muted)]">이미 계정이 있으신가요? <Link className="inline-flex min-h-11 items-center px-2 font-bold text-[var(--primary)] underline" href="/login">로그인 하기</Link></p></PageFrame>;
}

function LoginRequired({ children }: { children: React.ReactNode }) {
  const user = useSessionUser();
  if (user) return <>{children}</>;
  return <EmptyState action={<Link className="inline-flex min-h-11 items-center px-2 font-bold text-[var(--primary)] underline" href="/login">로그인하러 가기</Link>} description="웨이팅과 예약 내역은 로그인 후 확인할 수 있어요." title="로그인이 필요합니다." />;
}

export function MyWaitScreen({ initialTab = "wait", history = false }: { initialTab?: "wait" | "reserve"; history?: boolean }) {
  const [tab, setTab] = useState(initialTab);
  const panelId = "wait-history-panel";
  const panel = (kind: "wait" | "reserve") => <EmptyState action={!history ? <Link className="inline-flex min-h-11 items-center px-2 font-bold text-[var(--primary)] underline" href={kind === "wait" ? "/etc/my-wait" : "/etc/my-wait/reserve"}>지난 {kind === "wait" ? "웨이팅" : "예약"} 내역 보기</Link> : undefined} description={history ? "신청 내역이 없습니다." : kind === "wait" ? "원격 웨이팅 신청한 매장이 없습니다." : "방문 예약 매장이 없습니다."} title={kind === "wait" ? "원격 웨이팅" : "방문 예약"} />;
  return <PageFrame description={history ? "지난 웨이팅과 예약 내역을 확인하세요." : "진행 중인 웨이팅과 예약을 확인하세요."} title={history ? "웨이팅·예약 내역" : "나의 웨이링"}><LoginRequired><SegmentedControl items={[{ label: "웨이팅", value: "wait" }, { label: "예약", value: "reserve" }]} label="내역 종류" onChange={setTab} panelId={panelId} value={tab} /><div aria-labelledby={`${panelId}-tab-wait`} className="mt-5" hidden={tab !== "wait"} id={`${panelId}-wait`} role="tabpanel">{panel("wait")}</div><div aria-labelledby={`${panelId}-tab-reserve`} className="mt-5" hidden={tab !== "reserve"} id={`${panelId}-reserve`} role="tabpanel">{panel("reserve")}</div></LoginRequired></PageFrame>;
}

export function LikedScreen() {
  return <PageFrame description="좋아요 표시한 맛집에서 지금 웨이링 하세요!" title="관심 맛집"><LoginRequired><StoreList stores={storePreviews} /></LoginRequired></PageFrame>;
}

export function AlarmScreen() {
  const [items, setItems] = useState(alarms);
  const [deletedAlarm, setDeletedAlarm] = useState("");
  return <PageFrame title="알림"><p aria-live="polite" className="sr-only" role="status">{deletedAlarm}</p>{items.length ? <div className="space-y-3">{items.map((alarm) => <article className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4" key={alarm.id}><Link className="min-w-0 flex-1" href={alarm.content.includes("예약") ? "/my-wait/reserve" : "/my-wait"}><p className="font-bold text-[var(--text-strong)]">{alarm.content}</p><p className="mt-1 text-xs text-[var(--text-muted)]">{alarm.detail}</p></Link><button aria-label={`${alarm.content} 알림 삭제`} className="grid size-11 place-items-center text-sm font-bold text-[var(--primary)]" onClick={() => { setItems((current) => current.filter((item) => item.id !== alarm.id)); setDeletedAlarm("알림을 삭제했습니다."); }} type="button">삭제</button></article>)}</div> : <EmptyState description="새로 도착한 알림이 없어요." title="알림이 없습니다." />}</PageFrame>;
}

export function EtcScreen() {
  const user = useSessionUser();
  return <PageFrame title="더보기"><div className="rounded-3xl bg-[var(--surface-warm)] p-5"><p className="text-lg text-[var(--text-strong)]">{user ? <><strong>{user.nickname}</strong>님, 환영합니다.</> : "로그인이 필요합니다."}</p>{user && <div className="mt-4 grid grid-cols-4 gap-2 text-center text-sm"><Stat label="웨이팅" value={`${user.wait ?? 0}회`} /><Stat label="예약" value={`${user.reserve ?? 0}회`} /><Stat label="리뷰" value={`${user.review ?? 0}개`} /><Stat label="포인트" value={`${user.point ?? 0}p`} /></div>}</div><nav className="mt-6 divide-y overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">{user ? <><MenuLink href="/etc/my-wait" label="웨이팅/예약 내역" /><MenuLink href="/etc/review" label="리뷰 내역" /></> : <MenuLink href="/login" label="로그인" />}<MenuLink href="#" label="공지사항" /><MenuLink href="#" label="1:1 문의" /></nav></PageFrame>;
}

function Stat({ label, value }: { label: string; value: string }) { return <div><p className="text-[var(--text-muted)]">{label}</p><p className="mt-1 font-bold text-[var(--primary)]">{value}</p></div>; }
function MenuLink({ href, label }: { href: string; label: string }) { return href === "#" ? <p className="min-h-12 p-4 text-[var(--text-muted)]">{label}</p> : <Link className="flex min-h-12 items-center p-4 font-bold text-[var(--text-default)]" href={href}>{label}</Link>; }

export function ReviewHistoryScreen() { return <PageFrame description="작성한 리뷰 내역을 확인하세요." title="리뷰 내역"><LoginRequired><EmptyState description="첫 번째 리뷰를 작성해 맛집 경험을 남겨보세요." title="작성한 리뷰가 없습니다." /></LoginRequired></PageFrame>; }
