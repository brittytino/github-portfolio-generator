"use client";

import { useEffect, useState } from "react";

/** Follows `src` once it settles. Dragging in the color picker would otherwise load a page per step. */
export function useDeferredPreview(src: string) {
  const [settled, setSettled] = useState(src);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(src), 400);
    return () => clearTimeout(timer);
  }, [src]);
  return settled;
}
