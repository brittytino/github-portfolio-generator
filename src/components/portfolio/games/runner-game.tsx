"use client";

import { Heart, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { readColors, unlock, useGameLoop, type GameColors } from "@/components/portfolio/games/use-game-loop";

const HEIGHT = 180;
const GROUND = 146;
const HERO_X = 62;
const HERO_W = 12;
const HERO_H = 16;

const body = [
  "...hhhhhh...",
  "..hhhhhhhh..",
  "..hhhsssss..",
  "..hhsswsws..",
  "..hhssssss..",
  "...hsssss...",
  "..bbbbbbb...",
  ".bbbbbbbbb..",
  ".bbbbbbbbbs.",
  ".sbbbbbbb...",
  "..bbbbbbb...",
  "..ppppppp..."
];
const legs = {
  runA: ["..ppp.ppp...", ".ppp...ppp..", ".oo.....oo..", ".ooo....ooo."],
  runB: ["...ppppp....", "...ppppp....", "....ooo.....", "....oooo...."],
  jump: ["..pppppppp..", ".pp....ppo..", ".oo.....oo..", ".o.........."]
};
const bug = [
  "..a......a..",
  "...a....a...",
  "...rrrrrr...",
  "a.rrwrrwrr.a",
  ".arrkrrkrra.",
  "a.rrrrrrrr.a",
  ".arrdrrdrra.",
  "a.rrrrrrrr.a",
  ".a.rrrrrr.a."
];

type Thing = { kind: "bug" | "coin"; x: number; y: number; skill: string };
type Mode = "demo" | "playing" | "over" | "won";

type World = {
  tick: number;
  y: number;
  vy: number;
  speed: number;
  spawn: number;
  next: number;
  safe: number;
  things: Thing[];
  labels: Array<{ text: string; x: number; y: number; life: number }>;
  colors: GameColors | null;
};

const newWorld = (): World => ({
  tick: 0, y: 0, vy: 0, speed: 1.9, spawn: 50, next: 0, safe: 0, things: [], labels: [], colors: null
});

function sprite(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, map: Record<string, string>) {
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx += 1) {
      const color = map[row[dx]];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1);
      }
    }
  });
}

/** A runner where the pickups are the owner's skills. Plays itself until someone starts it. */
export function RunnerGame({ skills }: { skills: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World>(newWorld());
  const [mode, setMode] = useState<Mode>("demo");
  const [hearts, setHearts] = useState(3);
  const [found, setFound] = useState<string[]>([]);
  const goal = skills.slice(0, 12);

  const jump = useCallback(() => {
    if (world.current.y === 0) world.current.vy = 4.3;
  }, []);

  function start() {
    world.current = newWorld();
    setHearts(3);
    setFound([]);
    setMode("playing");
  }

  useEffect(() => {
    if (mode !== "playing") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;
      if (["Space", "ArrowUp", "KeyW"].includes(event.code)) {
        event.preventDefault();
        jump();
      } else if (event.code === "Escape") {
        setMode("demo");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, jump]);

  function step() {
    const w = world.current;
    const width = canvas.current?.width ?? 400;
    const playing = mode === "playing";
    w.tick += 1;
    if (mode === "over" || mode === "won") return;

    w.y = Math.max(0, w.y + w.vy);
    w.vy = w.y === 0 ? 0 : w.vy - 0.2;
    if (w.safe > 0) w.safe -= 1;
    if (playing) w.speed = Math.min(3.2, w.speed + 0.0004);

    w.spawn -= 1;
    if (w.spawn <= 0) {
      const isCoin = w.next % 2 === 0 && goal.length > 0;
      const pool = playing ? goal.filter((skill) => !found.includes(skill)) : goal;
      w.things.push({
        kind: isCoin ? "coin" : "bug",
        x: width + 12,
        y: isCoin ? (w.next % 4 === 0 ? 44 : 22) : 0,
        skill: isCoin ? (pool[(w.next / 2) % pool.length] ?? "") : ""
      });
      w.next += 1;
      w.spawn = 62 + ((w.next * 37) % 45);
    }

    const taken = new Set<Thing>();
    const things = w.things.map((thing) => ({ ...thing, x: thing.x - w.speed }));
    for (const thing of things) {
      if (!playing && w.y === 0) {
        const reach = thing.x - HERO_X;
        if ((thing.kind === "bug" && reach > 8 && reach < 28) || (thing.kind === "coin" && thing.y > 30 && reach > 20 && reach < 40)) jump();
      }
      if (Math.abs(thing.x - (HERO_X + HERO_W / 2)) > 10) continue;

      const overlap = thing.kind === "bug" ? w.y < 7 : w.y < thing.y + 10 && w.y + HERO_H > thing.y;
      if (!overlap) continue;
      if (thing.kind === "coin") {
        taken.add(thing);
        w.labels.push({ text: `+ ${thing.skill}`, x: thing.x, y: GROUND - thing.y - 12, life: 60 });
        if (playing && !found.includes(thing.skill)) {
          const next = [...found, thing.skill];
          setFound(next);
          if (next.length === goal.length) {
            setMode("won");
            unlock("Found every skill");
          }
        }
      } else if (playing && w.safe === 0) {
        w.safe = 90;
        setHearts(hearts - 1);
        if (hearts <= 1) setMode("over");
      }
    }
    w.things = things.filter((thing) => thing.x > -20 && !taken.has(thing));
    w.labels = w.labels.filter((label) => {
      label.life -= 1;
      label.y -= 0.35;
      return label.life > 0;
    });
  }

  function draw() {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;

    const width = Math.max(160, Math.round((element.clientWidth / element.clientHeight) * HEIGHT));
    if (element.width !== width) element.width = width;
    if (element.height !== HEIGHT) element.height = HEIGHT;

    const w = world.current;
    // Refreshed now and then so the light/dark switch reaches the canvas.
    if (!w.colors || w.tick % 20 === 0) w.colors = readColors(element);
    const c = w.colors;
    const travel = w.tick * (mode === "over" || mode === "won" ? 0 : 1);

    const tinted = (color: string, alpha: number, paint: () => void) => {
      ctx.fillStyle = c.background;
      paint();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      paint();
      ctx.globalAlpha = 1;
    };

    // Sky, in hard bands like an 8-bit gradient
    ctx.fillStyle = c.background;
    ctx.fillRect(0, 0, width, HEIGHT);
    for (let band = 0; band < 9; band += 1) {
      ctx.globalAlpha = 0.06 + band * 0.055;
      ctx.fillStyle = band < 4 ? c.c3 : band < 7 ? c.c2 : c.c1;
      ctx.fillRect(0, band * 15, width, 15);
    }
    ctx.globalAlpha = 1;

    // Stars
    ctx.fillStyle = c.foreground;
    for (let index = 0; index < 40; index += 1) {
      ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(index * 7 + w.tick / 50));
      ctx.fillRect((index * 97 + index * index * 13) % width, (index * 41) % 73, 1, 1);
    }
    ctx.globalAlpha = 1;

    // Sun
    const sunX = Math.round(width * 0.74);
    ctx.fillStyle = c.c1;
    for (let dy = -26; dy <= 26; dy += 2) {
      const half = Math.round(Math.sqrt(26 * 26 - dy * dy) / 2) * 2;
      if (dy < 4 || dy % 6 !== 0) ctx.fillRect(sunX - half, 82 + dy, half * 2, 2);
    }

    // Clouds
    for (let index = 0; index < 5; index += 1) {
      const span = width + 90;
      const x = Math.round((((index * 131 - travel * (0.1 + index * 0.03)) % span) + span) % span) - 60;
      const y = 14 + ((index * 23) % 42);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = c.foreground;
      ctx.fillRect(x, y + 6, 44, 6);
      ctx.fillRect(x + 8, y + 2, 26, 4);
      ctx.fillRect(x + 14, y - 2, 12, 4);
      ctx.globalAlpha = 1;
    }

    // Two stepped mountain ranges
    [
      { color: c.c3, alpha: 0.6, rate: 0.2, size: 118, height: 74 },
      { color: c.c2, alpha: 0.55, rate: 0.45, size: 84, height: 44 }
    ].forEach((range) => {
      const offset = (travel * range.rate) % range.size;
      for (let peak = -1; peak * range.size < width + range.size * 2; peak += 1) {
        const middle = Math.round(peak * range.size - offset + range.size / 2);
        const height = range.height - (((peak + Math.floor((travel * range.rate) / range.size)) * 13) % 22);
        tinted(range.color, range.alpha, () => {
          for (let level = 0; level < height; level += 4) {
            const half = Math.round(((height - level) / height) * range.size * 0.62);
            ctx.fillRect(middle - half, GROUND - level - 4, half * 2, 4);
          }
        });
      }
    });

    // Trees
    const treeSpan = 66;
    const treeOffset = (travel * 0.9) % treeSpan;
    const treeStart = Math.floor((travel * 0.9) / treeSpan);
    for (let index = 0; index * treeSpan < width + treeSpan * 2; index += 1) {
      const id = index + treeStart;
      const x = Math.round(index * treeSpan - treeOffset + ((id * 17) % 24)) - 20;
      const tall = 20 + ((id * 11) % 14);
      ctx.fillStyle = c.background;
      ctx.fillRect(x + 7, GROUND - 10, 4, 10);
      tinted(c.c1, 0.4, () => {
        for (let level = 0; level < tall; level += 5) {
          const half = 9 - Math.floor((level / tall) * 8);
          ctx.fillRect(x + 9 - half, GROUND - 10 - level - 5, half * 2, 5);
        }
      });
    }

    // Ground
    tinted(c.c1, 0.32, () => ctx.fillRect(0, GROUND, width, HEIGHT - GROUND));
    ctx.fillStyle = c.c1;
    ctx.fillRect(0, GROUND, width, 3);
    const tile = Math.round(travel * w.speed) % 16;
    ctx.globalAlpha = 0.45;
    for (let x = -tile; x < width; x += 16) {
      ctx.fillRect(x, GROUND + 3, 6, 2);
      ctx.fillStyle = c.background;
      ctx.fillRect(x + 4, GROUND + 12, 5, 2);
      ctx.fillRect(x + 11, GROUND + 22, 3, 2);
      ctx.fillStyle = c.c1;
    }
    ctx.globalAlpha = 1;

    // Pickups and bugs
    for (const thing of w.things) {
      if (thing.kind === "coin") {
        const y = GROUND - thing.y - 12 + Math.round(Math.sin((w.tick + thing.x) / 12) * 2);
        const half = [6, 5, 3, 1, 3, 5][Math.floor(w.tick / 7) % 6];
        ctx.fillStyle = c.foreground;
        ctx.fillRect(Math.round(thing.x) - half - 1, y + 1, half * 2 + 2, 10);
        ctx.fillRect(Math.round(thing.x) - half, y - 1, half * 2, 14);
        ctx.fillStyle = c.c1;
        ctx.fillRect(Math.round(thing.x) - half, y + 1, half * 2, 10);
        ctx.fillStyle = c.onC1;
        if (half > 3) ctx.fillRect(Math.round(thing.x) - 1, y + 3, 2, 6);
      } else {
        sprite(ctx, bug, thing.x - 6, GROUND - 9 + (Math.floor(w.tick / 8) % 2), {
          a: c.foreground, r: "#e5484d", d: "#8c1d22", w: "#ffffff", k: "#111111"
        });
      }
    }

    // Hero, blinking briefly after a hit
    if (w.safe % 10 < 6) {
      const pose = w.y > 0 ? legs.jump : Math.floor(w.tick / 7) % 2 ? legs.runA : legs.runB;
      const map = { h: "#4a2c2a", s: "#f2b48c", w: "#1b1b1b", b: c.c1, p: "#3a4a7a", o: "#ffffff" };
      const y = GROUND - HERO_H - w.y;
      const outline = Object.fromEntries(Object.keys(map).map((key) => [key, c.background]));
      const art = [...body, ...pose];
      [[-1, 0], [1, 0], [0, -1]].forEach(([dx, dy]) => sprite(ctx, art, HERO_X + dx, y + dy, outline));
      sprite(ctx, art, HERO_X, y, map);
    }

    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    for (const label of w.labels) {
      ctx.fillStyle = c.background;
      ctx.fillText(label.text, label.x + 1, label.y + 1);
      ctx.fillStyle = c.foreground;
      ctx.fillText(label.text, label.x, label.y);
    }
  }

  useGameLoop(canvas, mode === "playing", step, draw);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        aria-hidden
        onPointerDown={mode === "playing" ? jump : undefined}
        className="h-full w-full [image-rendering:pixelated]"
        style={{ touchAction: mode === "playing" ? "none" : undefined }}
      />

      {mode === "playing" ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-4 px-4 py-3 text-sm font-medium md:px-10">
          <span className="flex gap-1" aria-label={`${hearts} lives left`}>
            {[1, 2, 3].map((heart) => (
              <Heart key={heart} className={heart <= hearts ? "h-6 w-6 fill-[#e5484d] text-[#e5484d]" : "h-6 w-6 opacity-40"} />
            ))}
          </span>
          <span className="bg-background px-3 py-1" role="status">
            Skills {found.length}/{goal.length}
          </span>
        </div>
      ) : (
        <div className="absolute bottom-5 right-4 flex items-center gap-4 md:right-10">
          {mode !== "demo" ? (
            <p role="status" className="bg-background px-4 py-3 font-medium">
              {mode === "won" ? "You found every skill!" : `A bug got you. ${found.length} of ${goal.length} skills found.`}
            </p>
          ) : null}
          <button
            type="button"
            onClick={start}
            className="flex items-center gap-2 border-4 border-foreground bg-primary px-5 py-2 font-heading text-3xl text-primary-foreground shadow-[4px_4px_0_0_hsl(var(--foreground))] transition-transform hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            <Play className="h-5 w-5 fill-current" />
            {mode === "demo" ? "Play" : "Play again"}
          </button>
        </div>
      )}
      {mode === "playing" ? (
        <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-background px-3 py-1 text-sm">
          Space or tap to jump
        </p>
      ) : null}
    </div>
  );
}
