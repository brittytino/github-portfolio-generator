"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `step` at a fixed 60 updates per second and `draw` once per frame, only while the
 * canvas is on screen. With reduced motion it draws one still frame until `active` is set.
 */
export function useGameLoop(
  canvas: RefObject<HTMLCanvasElement | null>,
  active: boolean,
  step: () => void,
  draw: () => void
) {
  const callbacks = useRef({ step, draw });
  useEffect(() => {
    callbacks.current = { step, draw };
  });

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;

    const still = !active && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    let owed = 0;

    const tick = (now: number) => {
      owed = Math.min(owed + (last ? now - last : 0), 100);
      last = now;
      while (owed >= 1000 / 60) {
        callbacks.current.step();
        owed -= 1000 / 60;
      }
      callbacks.current.draw();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };
    const observer = new IntersectionObserver(([entry]) => {
      stop();
      if (!entry.isIntersecting) return;
      if (still) callbacks.current.draw();
      else frame = requestAnimationFrame(tick);
    });

    observer.observe(element);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [canvas, active]);
}

/** Resolved palette colors, for drawing on a canvas. */
export function readColors(element: Element) {
  const style = getComputedStyle(element);
  const color = (name: string) => `hsl(${style.getPropertyValue(name).trim()})`;
  return {
    background: color("--background"),
    foreground: color("--foreground"),
    surface: color("--surface"),
    c1: color("--primary"),
    onC1: color("--primary-foreground"),
    c2: color("--accent-2"),
    c3: color("--accent-3")
  };
}

export type GameColors = ReturnType<typeof readColors>;

export function unlock(title: string) {
  window.dispatchEvent(new CustomEvent("playfolio:achievement", { detail: title }));
}
