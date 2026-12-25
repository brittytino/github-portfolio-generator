"use client";

import { useEffect, useRef, useState } from "react";

import { readColors, unlock, useGameLoop, type GameColors } from "@/components/portfolio/games/use-game-loop";

const W = 640;
const H = 480;
const COLUMNS = 4;
const PADDLE_Y = 440;

type Brick = { x: number; y: number; w: number; label: string; color: "c1" | "c2" | "c3"; alive: boolean };
type Mode = "demo" | "playing" | "over" | "won";
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };

function layout(skills: string[]): Brick[] {
  const labels = (skills.length > 0 ? skills : ["Code", "Design", "Build", "Ship"]).slice(0, 20);
  const width = (W - 48) / COLUMNS;
  return labels.map((label, index) => {
    const row = Math.floor(index / COLUMNS);
    const inRow = Math.min(COLUMNS, labels.length - row * COLUMNS);
    const left = (W - inRow * width) / 2;
    return {
      x: left + (index % COLUMNS) * width + 4,
      y: 40 + row * 42,
      w: width - 8,
      label,
      color: (["c1", "c2", "c3"] as const)[row % 3],
      alive: true
    };
  });
}

const newWorld = (skills: string[]) => ({
  tick: 0,
  bricks: layout(skills),
  ball: { x: W / 2, y: 340, vx: 2.6, vy: -4 },
  trail: [] as Array<{ x: number; y: number }>,
  paddle: W / 2,
  target: W / 2,
  sparks: [] as Spark[],
  colors: null as GameColors | null
});

/** Brick breaker whose bricks are the owner's skills. Plays itself until someone starts it. */
export function BrickGame({ skills }: { skills: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(newWorld(skills));
  const [mode, setMode] = useState<Mode>("demo");
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);

  function start() {
    world.current = newWorld(skills);
    setLives(3);
    setScore(0);
    setMode("playing");
  }

  useEffect(() => {
    if (mode !== "playing") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;
      const offset = event.code === "ArrowLeft" ? -56 : event.code === "ArrowRight" ? 56 : 0;
      if (offset) {
        event.preventDefault();
        world.current.target = Math.min(W - 55, Math.max(55, world.current.target + offset));
      } else if (event.code === "Escape") {
        setMode("demo");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  function step() {
    const w = world.current;
    w.tick += 1;
    w.sparks = w.sparks.filter((spark) => {
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.vy += 0.12;
      spark.life -= 1;
      return spark.life > 0;
    });
    if (mode === "over" || mode === "won") return;

    const { ball } = w;
    if (mode === "demo") w.target = ball.x + Math.sin(w.tick / 40) * 30;
    w.paddle += (Math.min(W - 55, Math.max(55, w.target)) - w.paddle) * 0.28;
    w.trail = [{ x: ball.x, y: ball.y }, ...w.trail].slice(0, 12);
    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x < 10 || ball.x > W - 10) {
      ball.vx = Math.abs(ball.vx) * (ball.x < 10 ? 1 : -1);
    }
    if (ball.y < 10) ball.vy = Math.abs(ball.vy);
    if (ball.vy > 0 && ball.y > PADDLE_Y - 10 && ball.y < PADDLE_Y + 8 && Math.abs(ball.x - w.paddle) < 62) {
      ball.vy = -Math.abs(ball.vy);
      ball.vx = ((ball.x - w.paddle) / 55) * 4.2 + (w.tick % 3) * 0.1;
    }

    const hit = w.bricks.find(
      (brick) => brick.alive && ball.x > brick.x - 7 && ball.x < brick.x + brick.w + 7 && ball.y > brick.y - 7 && ball.y < brick.y + 41
    );
    if (hit) {
      hit.alive = false;
      ball.vy = -ball.vy;
      const color = w.colors?.[hit.color] ?? "#fff";
      for (let index = 0; index < 16; index += 1) {
        const angle = (index / 16) * Math.PI * 2;
        w.sparks.push({ x: ball.x, y: ball.y, vx: Math.cos(angle) * 3, vy: Math.sin(angle) * 3 - 1, life: 26 + (index % 4) * 5, color });
      }
      const cleared = w.bricks.every((brick) => !brick.alive);
      if (mode === "playing") {
        setScore(score + 1);
        if (cleared) {
          setMode("won");
          unlock("Cleared the board");
        }
      } else if (cleared) {
        w.bricks = layout(skills);
      }
    }

    if (ball.y > H + 20) {
      w.ball = { x: w.paddle, y: 400, vx: 2.2, vy: -4 };
      if (mode === "playing") {
        setLives(lives - 1);
        if (lives <= 1) setMode("over");
      }
    }
  }

  function draw() {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    if (element.width !== W * 2) {
      element.width = W * 2;
      element.height = H * 2;
    }

    const w = world.current;
    if (!w.colors || w.tick % 20 === 0) w.colors = readColors(element);
    const c = w.colors;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = "#07030f";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = c.c3;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = (w.tick / 3) % 32; y <= H; y += 32) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const brick of w.bricks) {
      if (!brick.alive) continue;
      const color = c[brick.color];
      ctx.shadowColor = color;
      ctx.shadowBlur = 24;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(brick.x, brick.y, brick.w, 34, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillRect(brick.x + 6, brick.y + 3, brick.w - 12, 3);
      ctx.fillStyle = "rgba(5,2,12,0.82)";
      ctx.beginPath();
      ctx.roundRect(brick.x + 3, brick.y + 8, brick.w - 6, 22, 4);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 15px system-ui, sans-serif";
      ctx.fillText(brick.label, brick.x + brick.w / 2, brick.y + 19.5, brick.w - 16);
    }

    w.trail.forEach((point, index) => {
      ctx.globalAlpha = (1 - index / 12) * 0.4;
      ctx.fillStyle = c.c2;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 8 - index * 0.5, 0, Math.PI * 2);
      ctx.fill();
    });
    for (const spark of w.sparks) {
      ctx.globalAlpha = Math.min(1, spark.life / 20);
      ctx.fillStyle = spark.color;
      ctx.fillRect(spark.x, spark.y, 5, 5);
    }
    ctx.globalAlpha = 1;

    ctx.shadowBlur = 22;
    ctx.shadowColor = c.c2;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(w.ball.x, w.ball.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = c.c1;
    ctx.fillStyle = c.c1;
    ctx.beginPath();
    ctx.roundRect(w.paddle - 55, PADDLE_Y, 110, 14, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  useGameLoop(canvas, mode === "playing", step, draw);

  return (
    <div className="relative overflow-hidden rounded-[1.25rem] bg-[#07030f] text-white">
      <canvas
        ref={canvas}
        aria-hidden
        className="block aspect-[4/3] w-full"
        style={{ touchAction: mode === "playing" ? "none" : undefined }}
        onPointerMove={(event) => {
          if (mode !== "playing") return;
          const box = event.currentTarget.getBoundingClientRect();
          world.current.target = ((event.clientX - box.left) / box.width) * W;
        }}
      />
      {/* Curved glass and scanlines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_rgba(0,0,0,0.85)]"
        style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0 1px, transparent 1px 3px)" }}
      />
      {mode === "playing" ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between px-5 py-2 text-sm font-semibold" role="status">
          <span>Bricks {score}/{Math.min(skills.length || 4, 20)}</span>
          <span>Lives {lives}</span>
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-[16%] flex flex-col items-center gap-3 px-4 text-center">
          {mode !== "demo" ? (
            <p role="status" className="rounded bg-black/80 px-4 py-2 font-heading text-lg">
              {mode === "won" ? "Board cleared!" : `Game over. ${score} bricks.`}
            </p>
          ) : null}
          <button
            type="button"
            onClick={start}
            className="rounded-full bg-primary px-6 py-3 font-heading text-base text-primary-foreground shadow-[0_0_30px_hsl(var(--primary)/0.7)] transition-transform hover:scale-105"
          >
            {mode === "demo" ? "Insert coin" : "Play again"}
          </button>
        </div>
      )}
    </div>
  );
}
