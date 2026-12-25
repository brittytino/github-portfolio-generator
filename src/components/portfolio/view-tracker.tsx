"use client";

import { useEffect } from "react";

type ViewTrackerProps = {
  username: string;
};

export function ViewTracker({ username }: ViewTrackerProps) {
  useEffect(() => {
    // The server ignores repeat views within 30 minutes, so don't spend a request on them.
    const key = `playfolio:viewed:${username}`;
    try {
      if (Date.now() - Number(sessionStorage.getItem(key)) < 30 * 60 * 1000) return;
      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // Storage can be blocked. The server still removes duplicates.
    }

    fetch(`/api/portfolio/${username}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referrer: document.referrer }),
      keepalive: true
    }).catch(() => undefined);
  }, [username]);

  return null;
}
