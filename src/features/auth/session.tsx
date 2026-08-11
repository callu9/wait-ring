"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const SESSION_USER_KEY = "user";

export type SessionUser = {
  id: string;
  nickname?: string;
  newAlarm?: number;
  wait?: number;
  reserve?: number;
  review?: number;
  point?: number;
};

const SessionUserContext = createContext<SessionUser | null>(null);

function isSessionUser(value: unknown): value is SessionUser {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    value.id.length > 0
  );
}

export function getStoredSessionUser(): SessionUser | null {
  if (typeof window === "undefined") return null;

  const storedValue = window.sessionStorage.getItem(SESSION_USER_KEY);
  if (!storedValue) return null;

  try {
    const parsedValue: unknown = JSON.parse(storedValue);
    return isSessionUser(parsedValue) ? parsedValue : null;
  } catch {
    return null;
  }
}

export function setStoredSessionUser(user: SessionUser) {
  window.sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user] = useState<SessionUser | null>(() => getStoredSessionUser());

  return <SessionUserContext.Provider value={user}>{children}</SessionUserContext.Provider>;
}

export function useSessionUser() {
  return useContext(SessionUserContext);
}
