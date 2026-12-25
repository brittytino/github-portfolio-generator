"use client";

import { useEffect } from "react";

type ViewTrackerProps = {
  username: string;
};

export function ViewTracker({ username }: ViewTrackerProps) {
  useEffect(() => {
    fetch(`/api/portfolio/${username}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referrer: document.referrer }),
      keepalive: true
    }).catch(() => undefined);
  }, [username]);

  return null;
}
