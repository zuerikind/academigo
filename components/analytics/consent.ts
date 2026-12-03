"use client";

import { useSyncExternalStore } from "react";

export const gaId = process.env.NEXT_PUBLIC_GA_ID;

const KEY = "ag-consent";
const CHANGE = "ag-consent-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
}

export function setConsent(value: "granted" | "denied" | null) {
  if (value) localStorage.setItem(KEY, value);
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(CHANGE));
}

/** "server" during SSR and hydration, "" while undecided. */
export function useConsent() {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) ?? "",
    () => "server",
  );
}
