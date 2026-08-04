"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import StoreList from "@/components/discovery/StoreList";
import { storePreviews } from "@/features/discovery/search";
import { setStoredSessionUser, useSessionUser } from "@/features/auth/session";

const alarms = [
  { id: 1, content: "호랑이식당 롯데영등포점 예약 완료", detail: "2022.00.00(월) 00:00 성인 0명" },
  { id: 2, content: "고든램지버거 입장 안내", detail: "2022.00.00(월) 00:00 성인 0명" },
  { id: 3, content: "고든램지버거 원격 웨이팅 등록", detail: "2022.00.00(월) 00:00 성인 0명" },
];

function PageFrame({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-xl px-5 pt-10"><h1 className="text-2xl font-bold">{title}</h1>{description && <p className="mt-1 text-sm text-stone-600">{description}</p>}<div className="mt-7">{children}</div></main>;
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

  return <PageFrame title="로그인"><form className="space-y-3" onSubmit={login}><input className="w-full rounded-xl border p-3" onChange={(event) => setId(event.target.value)} placeholder="아이디" required value={id} /><input className="w-full rounded-xl border p-3" onChange={(event) => setPassword(event.target.value)} placeholder="비밀번호" required type="password" value={password} /><button className="w-full rounded-xl bg-orange-500 py-3 font-semibold text-white" type="submit">로그인</button></form><p className="mt-5 text-center text-sm">계정이 없으신가요? <Link className="text-orange-600 underline" href="/signup">회원가입</Link></p></PageFrame>;
}

export function SignupScreen() {
  return <PageFrame title="회원가입"><div className="space-y-3"><button className="w-full rounded-xl bg-green-600 py-3 font-semibold text-white" type="button">네이버로 시작하기</button><button className="w-full rounded-xl bg-yellow-300 py-3 font-semibold" type="button">카카오로 시작하기</button><Link className="block rounded-xl bg-orange-500 py-3 text-center font-semibold text-white" href="/login">일반 회원가입 하기</Link></div><p className="mt-5 text-center text-sm">이미 계정이 있으신가요? <Link className="text-orange-600 underline" href="/login">로그인 하기</Link></p></PageFrame>;
}

function LoginRequired({ children }: { children: React.ReactNode }) {
  const user = useSessionUser();
  if (user) return <>{children}</>;
  return <div className="rounded-xl bg-orange-50 p-6 text-center"><p>로그인이 필요합니다.</p><Link className="mt-4 inline-block rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white" href="/login">로그인하러 가기</Link></div>;
}

export function MyWaitScreen({ initialTab = "wait", history = false }: { initialTab?: "wait" | "reserve"; history?: boolean }) {
  const [tab, setTab] = useState(initialTab);
  return <PageFrame description={history ? "지난 웨이팅/예약 내역을 확인하세요!" : "웨이팅/예약 내역을 확인하세요!"} title={history ? "웨이팅/예약 내역" : "나의 웨이링"}><LoginRequired><div className="flex rounded-xl bg-orange-50 p-1"><button className={tab === "wait" ? "flex-1 rounded-lg bg-white py-2 font-semibold" : "flex-1 py-2"} onClick={() => setTab("wait")} type="button">웨이팅</button><button className={tab === "reserve" ? "flex-1 rounded-lg bg-white py-2 font-semibold" : "flex-1 py-2"} onClick={() => setTab("reserve")} type="button">예약</button></div><div className="mt-6 rounded-xl border border-orange-100 p-5"><h2 className="font-semibold">{tab === "wait" ? "원격 웨이팅" : "방문 예약"}</h2><p className="mt-3 text-sm text-stone-600">{history ? "신청 내역이 없습니다." : tab === "wait" ? "원격 웨이팅 신청한 매장이 없습니다." : "방문 예약 매장이 없습니다."}</p>{!history && <Link className="mt-4 inline-block text-sm text-orange-600 underline" href={tab === "wait" ? "/etc/my-wait" : "/etc/my-wait/reserve"}>지난 {tab === "wait" ? "웨이팅" : "예약"} 내역</Link>}</div></LoginRequired></PageFrame>;
}

export function LikedScreen() {
  return <PageFrame description="좋아요 표시한 맛집에서 지금 웨이링 하세요!" title="관심 맛집"><LoginRequired><StoreList stores={storePreviews} /></LoginRequired></PageFrame>;
}

export function AlarmScreen() {
  const [items, setItems] = useState(alarms);
  return <PageFrame title="알림">{items.length ? <div className="space-y-3">{items.map((alarm) => <article className="flex items-center justify-between gap-3 rounded-xl border border-orange-100 p-4" key={alarm.id}><Link className="min-w-0" href={alarm.content.includes("예약") ? "/my-wait/reserve" : "/my-wait"}><p className="font-medium">{alarm.content}</p><p className="mt-1 text-xs text-stone-500">{alarm.detail}</p></Link><button className="text-sm text-orange-600" onClick={() => setItems((current) => current.filter((item) => item.id !== alarm.id))} type="button">지우기</button></article>)}</div> : <p className="rounded-xl bg-orange-50 p-6 text-center text-stone-600">도착한 알림 내역이 없습니다.</p>}</PageFrame>;
}

export function EtcScreen() {
  const user = useSessionUser();
  return <PageFrame title="더보기"><div className="rounded-xl bg-orange-50 p-5"><p className="text-lg">{user ? <><strong>{user.nickname}</strong>님, 환영합니다.</> : "로그인이 필요합니다."}</p>{user && <div className="mt-4 grid grid-cols-4 gap-2 text-center text-sm"><Stat label="웨이팅" value={`${user.wait ?? 0}회`} /><Stat label="예약" value={`${user.reserve ?? 0}회`} /><Stat label="리뷰" value={`${user.review ?? 0}개`} /><Stat label="포인트" value={`${user.point ?? 0}p`} /></div>}</div><nav className="mt-6 divide-y rounded-xl border border-orange-100">{user ? <><MenuLink href="/etc/my-wait" label="웨이팅/예약 내역" /><MenuLink href="/etc/review" label="리뷰 내역" /></> : <MenuLink href="/login" label="로그인" />}<MenuLink href="#" label="공지사항" /><MenuLink href="#" label="1:1 문의" /></nav></PageFrame>;
}

function Stat({ label, value }: { label: string; value: string }) { return <div><p className="text-stone-500">{label}</p><p className="mt-1 font-semibold text-orange-600">{value}</p></div>; }
function MenuLink({ href, label }: { href: string; label: string }) { return href === "#" ? <p className="p-4 text-stone-500">{label}</p> : <Link className="block p-4" href={href}>{label}</Link>; }

export function ReviewHistoryScreen() { return <PageFrame description="작성한 리뷰 내역을 확인하세요!" title="리뷰 내역"><LoginRequired><p className="rounded-xl bg-orange-50 p-6 text-center text-stone-600">리뷰 작성 내역이 없습니다.</p></LoginRequired></PageFrame>; }
