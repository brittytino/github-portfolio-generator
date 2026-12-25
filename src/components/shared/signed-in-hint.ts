"use client";

import { useSyncExternalStore } from "react";

const KEY = "playfolio:signed-in";
const subscribe = () => () => undefined;

/**
 * Remembers in this browser that someone signed in, so the home page can stay static. Only
 * decides which button to show; every dashboard page still checks the real session.
 */
export function setSignedInHint(signedIn: boolean) {
  try {
    if (signedIn) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked. The home page then shows the sign-in button.
  }
}

export function useSignedInHint() {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(KEY) === "1";
      } catch {
        return false;
      }
    },
    () => false
  );
}
